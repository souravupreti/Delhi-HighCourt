
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const seedAdmin = async () => {
  try {
    console.log('Connecting to MongoDB...');
    console.log(`MongoDB URI: ${process.env.MONGO_URI}`);
    await mongoose.connect(process.env.MONGO_URI);
    await User.deleteMany({});

    await User.create([
      {
        name: 'Arul Kumaran (Admin)',
        email: 'admin@delhihighcourt.nic.in',
        password: 'Password@123',
        role: 'admin',
        department: 'IT & Administration',
      },
      {
        name: 'Rohan Sharma (Intern)',
        email: 'rohan@delhihighcourt.nic.in',
        password: 'Password@123',
        role: 'employee',
        department: 'Judicial Branch',
      },
    ]);

    console.log('Seeded Admin & Employee accounts successfully!');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedAdmin();