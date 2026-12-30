import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { Ticket } from './models/Ticket.js';
import { User } from './models/User.js';
import { ticketService } from './services/ticketService.js';

const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@ticketdesk.dev',
    password: 'Admin@123',
    role: 'admin'
  },
  {
    name: 'Demo User',
    email: 'user@ticketdesk.dev',
    password: 'User@123',
    role: 'user'
  }
];

const sampleTickets = [
  {
    title: 'Fix login token refresh loop',
    description: 'Users are occasionally redirected back to /login when their access token expires mid-request.',
    status: 'in_progress',
    priority: 'high',
    ownerEmail: 'user@ticketdesk.dev'
  },
  {
    title: 'Add CSV export for monthly reports',
    description: 'Support downloading filtered analytics tables in CSV format with UTF-8 BOM.',
    status: 'open',
    priority: 'medium',
    ownerEmail: 'user@ticketdesk.dev'
  },
  {
    title: 'Database connection pool exhaustion under load',
    description: 'API returns 503 during peak traffic spikes when concurrent queries exceed pool limit.',
    status: 'open',
    priority: 'critical',
    ownerEmail: 'admin@ticketdesk.dev'
  },
  {
    title: 'Update footer copyright year and docs links',
    description: 'Ensure documentation and privacy links in the application footer point to the latest URLs.',
    status: 'resolved',
    priority: 'low',
    ownerEmail: 'user@ticketdesk.dev'
  },
  {
    title: 'Migrate legacy session cookies to HttpOnly',
    description: 'Set HttpOnly, SameSite=Lax, and Secure flags on authentication cookies across production.',
    status: 'closed',
    priority: 'high',
    ownerEmail: 'admin@ticketdesk.dev'
  },
  {
    title: 'Add keyboard shortcut for creating tickets',
    description: 'Allow pressing N on the dashboard to open the Create Ticket modal directly.',
    status: 'open',
    priority: 'low',
    ownerEmail: 'user@ticketdesk.dev'
  }
];

async function ensureUser({ name, email, password, role }) {
  let user = await User.findOne({ email });
  if (!user) {
    const passwordHash = await bcrypt.hash(password, 10);
    user = await User.create({ name, email, passwordHash, role });
    console.log(`Created ${role} user: ${email}`);
  } else {
    console.log(`User already exists: ${email} (${user.role})`);
  }
  return user;
}

async function seed() {
  try {
    await connectDatabase();

    const userMap = new Map();
    for (const account of sampleUsers) {
      const user = await ensureUser(account);
      userMap.set(account.email, user);
    }

    const defaultOwner = userMap.get('user@ticketdesk.dev');

    // Backfill any legacy tickets created before user ownership existed.
    const backfill = await Ticket.updateMany(
      { createdBy: { $exists: false } },
      { $set: { createdBy: defaultOwner._id } }
    );
    if (backfill.modifiedCount > 0) {
      console.log(`Assigned default owner to ${backfill.modifiedCount} legacy ticket(s).`);
    }

    let createdCount = 0;
    for (const item of sampleTickets) {
      const exists = await Ticket.exists({ title: item.title });
      if (exists) {
        console.log(`Skipping existing: ${item.title}`);
        continue;
      }
      const owner = userMap.get(item.ownerEmail) || defaultOwner;
      const created = await ticketService.createTicket(item, {
        id: String(owner._id),
        role: owner.role
      });
      createdCount += 1;
      console.log(`Created ${created.id}: ${created.title} (owner: ${owner.email})`);
    }

    const total = await Ticket.countDocuments();
    console.log(`Seed completed. Added ${createdCount} ticket(s); total in DB: ${total}.`);
  } finally {
    await disconnectDatabase();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
