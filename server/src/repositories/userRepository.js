import { User } from '../models/User.js';

export const userRepository = {
  async create(data) {
    const user = new User(data);
    return user.save();
  },

  async findByEmail(email, { includePassword = false } = {}) {
    const query = User.findOne({ email: email.trim().toLowerCase() });
    if (includePassword) {
      query.select('+passwordHash');
    }
    return query.exec();
  },

  async findById(id) {
    return User.findById(id).exec();
  },

  async findAll() {
    return User.find().sort('-createdAt').exec();
  }
};
