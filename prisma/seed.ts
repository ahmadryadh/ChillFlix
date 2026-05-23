import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // 1. Clean existing database
  console.log('🧹 Cleaning existing data...');
  await prisma.watchProgress.deleteMany({});
  await prisma.watchlist.deleteMany({});
  await prisma.contentGenre.deleteMany({});
  await prisma.genre.deleteMany({});
  await prisma.episode.deleteMany({});
  await prisma.season.deleteMany({});
  await prisma.content.deleteMany({});
  await prisma.profile.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Seed Genres
  console.log('🎭 Seeding genres...');
  const genresData = [
    { name: 'Action', slug: 'action' },
    { name: 'Comedy', slug: 'comedy' },
    { name: 'Drama', slug: 'drama' },
    { name: 'Sci-Fi', slug: 'sci-fi' },
    { name: 'Thriller', slug: 'thriller' },
    { name: 'Horror', slug: 'horror' },
  ];

  const genres: Record<string, any> = {};
  for (const g of genresData) {
    genres[g.slug] = await prisma.genre.create({ data: g });
  }

  // 3. Seed Movies (Content where isSeries = false)
  console.log('🎬 Seeding movies...');
  
  const moviesData = [
    {
      title: 'Sintel',
      description: 'A lonely young woman named Sintel befriends a baby dragon, but when it is snatched by an adult dragon, she embarks on a dangerous quest to find her companion.',
      releaseYear: 2010,
      rating: 'PG-13',
      thumbnailUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=500&auto=format&fit=crop&q=80',
      backdropUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1200&auto=format&fit=crop&q=80',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      durationSeconds: 888, // 14:48
      isSeries: false,
      genreSlugs: ['sci-fi', 'drama', 'action'],
    },
    {
      title: 'Big Buck Bunny',
      description: 'A large and lovable rabbit deals with three mischievous rodents who bully the local forest creatures and ruin his beautiful day.',
      releaseYear: 2008,
      rating: 'G',
      thumbnailUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=500&auto=format&fit=crop&q=80',
      backdropUrl: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&auto=format&fit=crop&q=80',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      durationSeconds: 596, // 9:56
      isSeries: false,
      genreSlugs: ['comedy'],
    },
    {
      title: 'Tears of Steel',
      description: 'Set in a dystopian future, a group of scientists attempts to prevent a giant robot invasion by altering memories from a failed romance decades earlier.',
      releaseYear: 2012,
      rating: 'PG-13',
      thumbnailUrl: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=500&auto=format&fit=crop&q=80',
      backdropUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1200&auto=format&fit=crop&q=80',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      durationSeconds: 734, // 12:14
      isSeries: false,
      genreSlugs: ['sci-fi', 'action', 'thriller'],
    },
  ];

  for (const m of moviesData) {
    const { genreSlugs, ...movieInfo } = m;
    const content = await prisma.content.create({ data: movieInfo });
    
    // Create junction records
    for (const slug of genreSlugs) {
      await prisma.contentGenre.create({
        data: {
          contentId: content.id,
          genreId: genres[slug].id,
        },
      });
    }
  }

  // 4. Seed TV Shows & Seasons & Episodes (Content where isSeries = true)
  console.log('📺 Seeding TV shows...');

  const showsData = [
    {
      title: 'Cosmic Journeys',
      description: 'Journey to the edge of the universe to explore black holes, distant star clusters, and the wonders of Saturn\'s rings in this spectacular educational sci-fi docuseries.',
      releaseYear: 2024,
      rating: 'TV-G',
      thumbnailUrl: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=500&auto=format&fit=crop&q=80',
      backdropUrl: 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=1200&auto=format&fit=crop&q=80',
      isSeries: true,
      genreSlugs: ['sci-fi', 'drama'],
      seasons: [
        {
          seasonNumber: 1,
          title: 'Season 1: Deep Cosmos',
          episodes: [
            {
              episodeNumber: 1,
              title: 'The Edge of Space',
              description: 'A look at the outer atmospheres and our early achievements in exiting planet Earth.',
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
              durationSeconds: 15,
            },
            {
              episodeNumber: 2,
              title: 'Rings of Saturn',
              description: 'A deeper exploration of Saturn\'s magnificent icy ring system and its mystery moons.',
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
              durationSeconds: 15,
            },
            {
              episodeNumber: 3,
              title: 'Black Holes Unveiled',
              description: 'Scientists share the latest visual evidence regarding gravitational waves and black hole horizons.',
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
              durationSeconds: 15,
            },
          ],
        },
      ],
    },
    {
      title: 'Wildlife Chronicles',
      description: 'Get an intimate close-up view of predators on the African savannah and the fascinating creatures dwelling in the deepest, darkest trenches of the ocean floor.',
      releaseYear: 2023,
      rating: 'TV-PG',
      thumbnailUrl: 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?w=500&auto=format&fit=crop&q=80',
      backdropUrl: 'https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd?w=1200&auto=format&fit=crop&q=80',
      isSeries: true,
      genreSlugs: ['drama'],
      seasons: [
        {
          seasonNumber: 1,
          title: 'Season 1: Wild Frontiers',
          episodes: [
            {
              episodeNumber: 1,
              title: 'Predators of the Serengeti',
              description: 'Follow a lion pride and a lone cheetah as they seek prey across the golden savannah.',
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
              durationSeconds: 15,
            },
            {
              episodeNumber: 2,
              title: 'Deep Ocean Wonders',
              description: 'Submerging miles into the abyss to capture footage of bioluminescent deep-sea predators.',
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
              durationSeconds: 15,
            },
          ],
        },
      ],
    },
  ];

  for (const s of showsData) {
    const { genreSlugs, seasons, ...showInfo } = s;
    const content = await prisma.content.create({ data: showInfo });

    // Link genres
    for (const slug of genreSlugs) {
      await prisma.contentGenre.create({
        data: {
          contentId: content.id,
          genreId: genres[slug].id,
        },
      });
    }

    // Seed Seasons & Episodes
    for (const seasonInfo of seasons) {
      const season = await prisma.season.create({
        data: {
          seasonNumber: seasonInfo.seasonNumber,
          title: seasonInfo.title,
          contentId: content.id,
        },
      });

      for (const ep of seasonInfo.episodes) {
        await prisma.episode.create({
          data: {
            ...ep,
            seasonId: season.id,
          },
        });
      }
    }
  }

  // 5. Seed a Default User & Profiles (For Testing)
  console.log('👤 Seeding default user & profiles...');
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('password123', salt);

  const defaultUser = await prisma.user.create({
    data: {
      email: 'test@chillflix.com',
      passwordHash,
      subscriptionActive: true,
    },
  });

  const profile1 = await prisma.profile.create({
    data: {
      name: 'Alan (Main)',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      isKid: false,
      userId: defaultUser.id,
    },
  });

  const profile2 = await prisma.profile.create({
    data: {
      name: 'Kids Profile',
      avatarUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=150&auto=format&fit=crop&q=80',
      isKid: true,
      userId: defaultUser.id,
    },
  });

  // 6. Seed default Watchlist
  console.log('📌 Seeding watchlists...');
  const allMovies = await prisma.content.findMany({ where: { isSeries: false } });
  if (allMovies.length > 0) {
    await prisma.watchlist.create({
      data: {
        profileId: profile1.id,
        contentId: allMovies[0].id,
      },
    });
  }

  // 7. Seed default WatchProgress
  console.log('📈 Seeding watch progress...');
  if (allMovies.length > 1) {
    await prisma.watchProgress.create({
      data: {
        profileId: profile1.id,
        contentId: allMovies[1].id,
        resumeTimeSeconds: 120, // 2 minutes watched
        isFinished: false,
      },
    });
  }

  console.log('🎉 Seeding successfully completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
