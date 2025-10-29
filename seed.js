
const admin = require('firebase-admin');

// IMPORTANT: Before running, set the GOOGLE_APPLICATION_CREDENTIALS environment variable
// In your terminal, run:
// export GOOGLE_APPLICATION_CREDENTIALS="/path/to/your/serviceAccountKey.json"
// You can download this file from your Firebase project settings.
// However, since we are in the Firebase Studio environment, it might pick up the credentials automatically.

const serviceAccount = require('./walveefb-74609993-8b324-firebase-adminsdk-g1g1g-a9254e5b30.json'); // ** THIS FILE NEEDS TO BE DOWNLOADED FROM FIREBASE CONSOLE **

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

const users = [
  {
    id: 'user_1',
    name: 'Leo',
    avatar: 'https://randomuser.me/api/portraits/men/1.jpg',
    stolenTrips: ['trip_2']
  },
  {
    id: 'user_2',
    name: 'Sofia',
    avatar: 'https://randomuser.me/api/portraits/women/2.jpg',
    stolenTrips: []
  },
   {
    id: 'user_3',
    name: 'Gui',
    avatar: 'https://randomuser.me/api/portraits/men/3.jpg',
    stolenTrips: []
  }
];

const cities = [
    {
        id: 'city_1',
        name: 'Tokyo',
        country: 'Japan',
        image: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?q=80&w=2670&auto=format&fit=crop'
    },
    {
        id: 'city_2',
        name: 'Kyoto',
        country: 'Japan',
        image: 'https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?q=80&w=2670&auto=format&fit=crop'
    },
    {
        id: 'city_3',
        name: 'Paris',
        country: 'France',
        image: 'https://images.unsplash.com/photo-1502602898657-3e91760c0337?q=80&w=2670&auto=format&fit=crop'
    },
    {
        id: 'city_4',
        name: 'Rome',
        country: 'Italy',
        image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=2596&auto=format&fit=crop'
    }
];

const places = [
    // Tokyo Places
    { id: 'place_1', cityId: 'city_1', name: 'Shibuya Crossing', description: 'The world\'s busiest intersection.', image: 'https://images.unsplash.com/photo-1532236234282-f07663332a67?q=80&w=2670&auto=format&fit=crop' },
    { id: 'place_2', cityId: 'city_1', name: 'Tokyo Skytree', description: 'Observation tower with panoramic city views.', image: 'https://images.unsplash.com/photo-1536094513333-52474b355b23?q=80&w=2574&auto=format&fit=crop' },
    { id: 'place_3', cityId: 'city_1', name: 'Sushi Dai', description: 'Famous sushi restaurant near Toyosu Market.', image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=2670&auto=format&fit=crop' },

    // Kyoto Places
    { id: 'place_4', cityId: 'city_2', name: 'Fushimi Inari Shrine', description: 'Iconic shrine with thousands of torii gates.', image: 'https://images.unsplash.com/photo-1589793463308-5d27b59e38c3?q=80&w=2670&auto=format&fit=crop' },
    { id: 'place_5', cityId: 'city_2', name: 'Arashiyama Bamboo Grove', description: 'A magical, towering bamboo forest.', image: 'https://images.unsplash.com/photo-1578339161274-04b3b341f237?q=80&w=2670&auto=format&fit=crop' },

    // Paris Places
    { id: 'place_6', cityId: 'city_3', name: 'Eiffel Tower', description: 'The most famous landmark in Paris.', image: 'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?q=80&w=2574&auto=format&fit=crop' },
    { id: 'place_7', cityId: 'city_3', name: 'Louvre Museum', description: 'Home to the Mona Lisa and countless treasures.', image: 'https://images.unsplash.com/photo-1593332924391-4a57c172939f?q=80&w=2670&auto=format&fit=crop' },

    // Rome Places
    { id: 'place_8', cityId: 'city_4', name: 'Colosseum', description: 'Ancient Roman gladiatorial arena.', image: 'https://images.unsplash.com/photo-1583433917957-24b58cc5c21f?q=80&w=2670&auto=format&fit=crop' },
    { id: 'place_9', cityId: 'city_4', name: 'Trattoria Da Enzo al 29', description: 'Authentic Roman cuisine in Trastevere.', image: 'https://plus.unsplash.com/premium_photo-1672369069135-373e44534a66?q=80&w=2670&auto=format&fit=crop' }
];

const trips = [
  {
    id: 'trip_1',
    title: 'Japan Discovery: From Neon-lit Tokyo to Serene Kyoto',
    description: 'An 8-day whirlwind tour through the heart of Japan, experiencing the best of its modern and ancient capitals.',
    ownerId: 'user_2', // Sofia
    likes: 128,
    steals: 42,
    itinerary: [
      {
        cityId: 'city_1',
        cityName: 'Tokyo',
        places: ['place_1', 'place_2', 'place_3']
      },
      {
        cityId: 'city_2',
        cityName: 'Kyoto',
        places: ['place_4', 'place_5']
      }
    ]
  },
  {
    id: 'trip_2',
    title: 'European Classics: Paris & Rome',
    description: 'A 10-day journey exploring the art, history, and culinary delights of two of Europe\'s most iconic cities.',
    ownerId: 'user_1', // Leo
    likes: 256,
    steals: 89,
    itinerary: [
      {
        cityId: 'city_3',
        cityName: 'Paris',
        places: ['place_6', 'place_7']
      },
      {
        cityId: 'city_4',
        cityName: 'Rome',
        places: ['place_8', 'place_9']
      }
    ]
  }
];

const uploadCollection = async (collectionName, data) => {
  const collectionRef = db.collection(collectionName);
  const batch = db.batch();

  data.forEach(item => {
    const docRef = collectionRef.doc(item.id);
    batch.set(docRef, item);
  });

  await batch.commit();
  console.log(`Uploaded ${data.length} documents to ${collectionName}`);
};

const seedDatabase = async () => {
  try {
    await uploadCollection('users', users);
    await uploadCollection('cities', cities);
    await uploadCollection('places', places);
    await uploadCollection('trips', trips);
    console.log('\nDatabase seeded successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

seedDatabase();
