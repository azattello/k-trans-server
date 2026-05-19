const path = require('path');
process.env.NODE_CONFIG_DIR = path.join(__dirname, '..', 'config');
const mongoose = require('mongoose');
const config = require('config');
const User = require('../models/User');

const adminData = {
  phone: 87478649337,
  password: 'qwerty04',
  name: 'Админ',
  surname: 'Администратор',
  role: 'admin'
};

function getRandomSimplePhone() {
  const prefix = '877';
  const suffix = String(Math.floor(Math.random() * 9000000) + 1000000); // 7 цифр
  return Number(prefix + suffix);
}

function getPersonalId(phone) {
  const phoneString = String(phone).replace(/\D/g, '');
  return phoneString.slice(-4);
}

async function main() {
  await mongoose.connect(config.get('dbUrl'));
  console.log('Connected to MongoDB');

  const existingAdmin = await User.findOne({ phone: adminData.phone });
  if (existingAdmin) {
    console.log(`Admin уже существует: ${existingAdmin.phone}`);
  } else {
    const admin = new User({
      phone: adminData.phone,
      password: adminData.password,
      name: adminData.name,
      surname: adminData.surname,
      role: adminData.role,
      personalId: getPersonalId(adminData.phone),
      createdAt: new Date()
    });

    await admin.save();
    console.log(`Admin создан: ${adminData.phone} / ${adminData.password}`);
  }

  let userPhone = getRandomSimplePhone();
  let existingUser = await User.findOne({ phone: userPhone });

  while (existingUser || userPhone === adminData.phone) {
    userPhone = getRandomSimplePhone();
    existingUser = await User.findOne({ phone: userPhone });
  }

  const simpleUser = new User({
    phone: userPhone,
    password: '1234',
    name: 'Пользователь',
    surname: 'Обычный',
    role: 'client',
    personalId: getPersonalId(userPhone),
    createdAt: new Date()
  });

  await simpleUser.save();
  console.log(`Пользователь создан: ${userPhone} / 1234`);
  console.log(`personalId: ${simpleUser.personalId}`);

  await mongoose.disconnect();
  console.log('Готово. Соединение закрыто.');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
