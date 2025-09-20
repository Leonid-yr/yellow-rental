// Скрипт для добавления тестовых данных в Firebase
// Запускать только один раз для инициализации данных

import { db } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';

const testBikes = [
  {
    name: 'Honda PCX 150',
    model: 'PCX 150',
    brand: 'Honda',
    engineSize: '150cc',
    type: 'Automatic',
    pricePerDay: 800,
    currency: 'THB',
    image: '/images/honda-pcx-150.jpg',
    features: ['ABS', 'LED Lights', 'Digital Display', 'USB Charging'],
    available: true,
    availableLocations: ['patong', 'kata', 'karon', 'airport'],
    rating: 4.8,
    reviews: 127,
    description: 'Perfect for city riding and beach exploration',
    fuelType: 'Gasoline',
    maxSpeed: '120 km/h',
    fuelCapacity: '8.1L',
    weight: '131kg',
    seatHeight: '764mm'
  },
  {
    name: 'Yamaha NMAX 155',
    model: 'NMAX 155',
    brand: 'Yamaha',
    engineSize: '155cc',
    type: 'Automatic',
    pricePerDay: 900,
    currency: 'THB',
    image: '/images/yamaha-nmax-155.jpg',
    features: ['ABS', 'LED Lights', 'Smart Key', 'Blue Core Engine'],
    available: true,
    availableLocations: ['patong', 'kata', 'karon', 'phuket-town'],
    rating: 4.9,
    reviews: 89,
    description: 'Premium scooter with advanced technology',
    fuelType: 'Gasoline',
    maxSpeed: '130 km/h',
    fuelCapacity: '7.1L',
    weight: '127kg',
    seatHeight: '765mm'
  },
  {
    name: 'Honda Click 125',
    model: 'Click 125',
    brand: 'Honda',
    engineSize: '125cc',
    type: 'Automatic',
    pricePerDay: 600,
    currency: 'THB',
    image: '/images/honda-click-125.jpg',
    features: ['Economical', 'Easy to Ride', 'Comfortable Seat'],
    available: true,
    availableLocations: ['patong', 'kata', 'karon', 'airport', 'phuket-town'],
    rating: 4.7,
    reviews: 203,
    description: 'Economical and reliable for daily use',
    fuelType: 'Gasoline',
    maxSpeed: '100 km/h',
    fuelCapacity: '4.2L',
    weight: '103kg',
    seatHeight: '750mm'
  },
  {
    name: 'Yamaha Aerox 155',
    model: 'Aerox 155',
    brand: 'Yamaha',
    engineSize: '155cc',
    type: 'Automatic',
    pricePerDay: 950,
    currency: 'THB',
    image: '/images/yamaha-aerox-155.jpg',
    features: ['Sporty Design', 'ABS', 'LED Lights', 'Racing Style'],
    available: true,
    availableLocations: ['patong', 'kata', 'karon'],
    rating: 4.6,
    reviews: 156,
    description: 'Sporty scooter for adventure seekers',
    fuelType: 'Gasoline',
    maxSpeed: '135 km/h',
    fuelCapacity: '5.5L',
    weight: '125kg',
    seatHeight: '790mm'
  },
  {
    name: 'Honda Wave 110i',
    model: 'Wave 110i',
    brand: 'Honda',
    engineSize: '110cc',
    type: 'Semi-Automatic',
    pricePerDay: 500,
    currency: 'THB',
    image: '/images/honda-wave-110i.jpg',
    features: ['Economical', 'Durable', 'Easy Maintenance'],
    available: true,
    availableLocations: ['patong', 'kata', 'karon', 'airport', 'phuket-town', 'kathu'],
    rating: 4.5,
    reviews: 312,
    description: 'Classic and reliable motorcycle',
    fuelType: 'Gasoline',
    maxSpeed: '90 km/h',
    fuelCapacity: '4L',
    weight: '95kg',
    seatHeight: '760mm'
  }
];

export const seedBikes = async () => {
  try {
    console.log('🌱 Starting to seed bikes data...');
    
    const bikesCollection = collection(db, 'bikes');
    
    for (const bike of testBikes) {
      const docRef = await addDoc(bikesCollection, bike);
      console.log(`✅ Added bike: ${bike.name} with ID: ${docRef.id}`);
    }
    
    console.log('🎉 Successfully seeded all bikes data!');
    return { success: true, count: testBikes.length };
    
  } catch (error) {
    console.error('❌ Error seeding bikes:', error);
    return { success: false, error: error.message };
  }
};

// Функция для запуска из консоли браузера (только для разработки)
if (typeof window !== 'undefined') {
  window.seedBikes = seedBikes;
}

