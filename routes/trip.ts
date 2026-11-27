import { Router, Request, Response } from 'express';
import { generateTripPlan, TripRequest } from '../services/geminiService.ts';

export const tripRouter = Router();

export const FEATURED_DESTINATIONS = [
  {
    id: 'ladakh',
    name: 'Ladakh',
    region: 'India',
    country: 'India',
    tag: 'Mountain Passes & Monasteries',
    description: 'Land of high passes, azure Pangong Tso, Buddhist gompas, and dramatic stark Himalayan valleys.',
    bestFor: 'Adventure & Photography',
    idealDays: 6,
    budgetEstimate: '₹35,000 - ₹55,000',
    bestSeason: 'May to September',
    videoFileName: 'ladakh.mp4',
    // Fallback public video & high-res scenery image
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-flying-over-a-snowy-mountain-range-40348-large.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=600&q=80',
    topAttractions: ['Pangong Lake', 'Nubra Valley', 'Thiksey Monastery', 'Khardung La Pass']
  },
  {
    id: 'kashmir',
    name: 'Jammu & Kashmir',
    region: 'India',
    country: 'India',
    tag: 'Paradise on Earth',
    description: 'Tranquil Shikara rides on Dal Lake, blooming saffron fields, Mughal gardens, and snow-kissed Gulmarg.',
    bestFor: 'Romantic & Relaxation',
    idealDays: 5,
    budgetEstimate: '₹28,000 - ₹45,000',
    bestSeason: 'April to October / Dec for Snow',
    videoFileName: 'kashmir.mp4',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-a-mountain-lake-at-sunset-41484-large.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=600&q=80',
    topAttractions: ['Dal Lake Shikara', 'Gulmarg Gondola', 'Betaab Valley Pahalgam', 'Shalimar Bagh']
  },
  {
    id: 'paris',
    name: 'Paris',
    region: 'Europe',
    country: 'France',
    tag: 'City of Light & Art',
    description: 'Iconic Eiffel Tower, artistic treasures of the Louvre, cobblestone Montmartre, and golden Seine bridges.',
    bestFor: 'Culture, Romance & Food',
    idealDays: 5,
    budgetEstimate: '€900 - €1,600',
    bestSeason: 'May to September',
    videoFileName: 'paris.mp4',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-the-eiffel-tower-in-paris-42999-large.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80',
    topAttractions: ['Eiffel Tower', 'Louvre Museum', 'Montmartre & Sacré-Cœur', 'Seine River Cruise']
  },
  {
    id: 'london',
    name: 'London',
    region: 'Europe',
    country: 'United Kingdom',
    tag: 'Royalty & Historic Charms',
    description: 'Historic Westminster, Big Ben, world-class West End theatres, royal parks, and iconic red double-deckers.',
    bestFor: 'History, Family & Culture',
    idealDays: 5,
    budgetEstimate: '£850 - £1,500',
    bestSeason: 'June to September',
    videoFileName: 'london.mp4',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-big-ben-and-westminster-bridge-in-london-41846-large.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=600&q=80',
    topAttractions: ['Big Ben & Westminster', 'Tower Bridge', 'British Museum', 'Borough Market']
  },
  {
    id: 'switzerland',
    name: 'Switzerland',
    region: 'Europe',
    country: 'Switzerland',
    tag: 'Alpine Majesty & Lakes',
    description: 'Emerald lakes, Glacier Express scenic railways, soaring Matterhorn peak, and pristine chalet villages.',
    bestFor: 'Nature, Luxury & Scenic Railways',
    idealDays: 7,
    budgetEstimate: 'CHF 1,400 - CHF 2,500',
    bestSeason: 'June to October / Jan for Skiing',
    videoFileName: 'switzerland.mp4',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-drone-view-of-a-snow-covered-mountain-40346-large.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=600&q=80',
    topAttractions: ['Matterhorn Zermatt', 'Jungfraujoch', 'Lake Geneva', 'Interlaken']
  },
  {
    id: 'manali',
    name: 'Manali',
    region: 'India',
    country: 'India',
    tag: 'Pine Forests & Adventure',
    description: 'Towering cedar pine forests, roaring Beas river, Solang valley adventures, and snow-filled Rohtang Pass.',
    bestFor: 'Backpacking, Adventure & Youth',
    idealDays: 4,
    budgetEstimate: '₹18,000 - ₹30,000',
    bestSeason: 'October to June',
    videoFileName: 'manali.mp4',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-forest-covered-with-fog-and-trees-42525-large.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=80',
    topAttractions: ['Solang Valley', 'Rohtang Pass', 'Old Manali Cafes', 'Hadimba Temple']
  },
  {
    id: 'goa',
    name: 'Goa',
    region: 'India',
    country: 'India',
    tag: 'Sun, Sand & Portuguese Soul',
    description: 'Golden sun-drenched beaches, Portuguese colonial churches, fresh seafood shacks, and vibrant coastal nightlife.',
    bestFor: 'Beach, Relaxation & Nightlife',
    idealDays: 4,
    budgetEstimate: '₹20,000 - ₹38,000',
    bestSeason: 'November to March',
    videoFileName: 'goa.mp4',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-waves-coming-to-the-beach-5016-large.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80',
    topAttractions: ['Palolem & Anjuna Beach', 'Fontainhas Latin Quarter', 'Dudhsagar Falls', 'Chapora Fort']
  },
  {
    id: 'dubai',
    name: 'Dubai',
    region: 'Middle East',
    country: 'United Arab Emirates',
    tag: 'Futuristic Luxury & Deserts',
    description: 'Towering Burj Khalifa, desert dune bashing safaris, luxury shopping malls, and illuminated Marina cruises.',
    bestFor: 'Luxury, Architecture & Family',
    idealDays: 5,
    budgetEstimate: 'AED 3,200 - AED 6,000',
    bestSeason: 'November to April',
    videoFileName: 'dubai.mp4',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-skyscrapers-in-a-city-42478-large.mp4',
    imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80',
    topAttractions: ['Burj Khalifa', 'Dubai Marina', 'Desert Safari', 'Museum of the Future']
  }
];

// GET /api/destinations
tripRouter.get('/destinations', (req: Request, res: Response) => {
  res.json({
    success: true,
    destinations: FEATURED_DESTINATIONS
  });
});

// POST /api/generate-trip
tripRouter.post('/generate-trip', async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      destination,
      startingLocation,
      travelers,
      duration,
      travelDate,
      budget,
      currency,
      travelStyle,
      accommodationPreference,
      foodPreference,
      transportation,
      additionalPreferences
    } = req.body;

    if (!destination || typeof destination !== 'string' || destination.trim().length === 0) {
      res.status(400).json({
        success: false,
        error: 'Please enter a valid destination.'
      });
      return;
    }

    const durationNum = parseInt(String(duration), 10);
    if (isNaN(durationNum) || durationNum < 1 || durationNum > 30) {
      res.status(400).json({
        success: false,
        error: 'Trip duration must be between 1 and 30 days.'
      });
      return;
    }

    const budgetNum = parseFloat(String(budget));
    if (isNaN(budgetNum) || budgetNum <= 0) {
      res.status(400).json({
        success: false,
        error: 'Please specify a positive budget amount.'
      });
      return;
    }

    const tripParams: TripRequest = {
      destination: destination.trim(),
      startingLocation: startingLocation?.trim() || '',
      travelers: parseInt(String(travelers), 10) || 1,
      duration: durationNum,
      travelDate: travelDate || '',
      budget: budgetNum,
      currency: currency || 'INR',
      travelStyle: travelStyle || 'Adventure',
      accommodationPreference: accommodationPreference || 'Hotel',
      foodPreference: foodPreference || 'No Preference',
      transportation: transportation || 'Mixed',
      additionalPreferences: additionalPreferences || ''
    };

    console.log(`[WanderAI] Generating trip for ${tripParams.destination} (${tripParams.duration} days, ${tripParams.budget} ${tripParams.currency})`);
    const tripPlan = await generateTripPlan(tripParams);

    res.json({
      success: true,
      trip: tripPlan
    });
  } catch (error: any) {
    console.error('[WanderAI] Error in /api/generate-trip:', error);
    res.status(500).json({
      success: false,
      error: 'We were unable to generate your travel plan at this moment. Please check your inputs and try again.'
    });
  }
});
