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

  // 2. Seed Genres from message.txt
  console.log('🎭 Seeding genres...');
  const genresData = [
    { name: 'Aksi', slug: 'aksi' },
    { name: 'Horor', slug: 'horor' },
    { name: 'Romantis', slug: 'romantis' },
    { name: 'Sci-Fi', slug: 'scifi' },
    { name: 'Petualangan', slug: 'petualangan' },
    { name: 'Komedi', slug: 'komedi' },
    { name: 'Misteri', slug: 'misteri' },
    { name: 'Musikal', slug: 'musikal' },
    { name: 'Kriminal', slug: 'kriminal' },
    { name: 'Fantasi', slug: 'fantasi' },
  ];

  const genres: Record<string, any> = {};
  for (const g of genresData) {
    genres[g.slug] = await prisma.genre.create({ data: g });
  }

  // 3. Seed Movies from mockup (18 movies + 4 FYC premium films)
  console.log('🎬 Seeding movies...');
  
  const moviesData = [
    // --- 18 Mockup Browse Movies ---
    {
      title: 'The Last Take',
      description: 'Pertarungan sengit di balik layar sebuah film aksi yang penuh intrik dan baku tembak nyata.',
      releaseYear: 2025,
      rating: 'PG-13',
      thumbnailUrl: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/1117132/pexels-photo-1117132.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      durationSeconds: 888,
      isSeries: false,
      ratingScore: 8.4,
      genreSlugs: ['aksi'],
    },
    {
      title: 'Hutan Kesunyian',
      description: 'Sekelompok petualang terjebak di tengah kabut abadi hutan angker yang menyimpan rahasia kelam.',
      releaseYear: 2024,
      rating: 'R',
      thumbnailUrl: 'https://images.pexels.com/photos/3772353/pexels-photo-3772353.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/3772353/pexels-photo-3772353.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      durationSeconds: 734,
      isSeries: false,
      ratingScore: 7.8,
      genreSlugs: ['horor'],
    },
    {
      title: 'Cinta di Ujung Senja',
      description: 'Kisah romansa manis sepasang kekasih yang harus bertahan di tengah perbedaan dan ujian waktu.',
      releaseYear: 2025,
      rating: 'PG',
      thumbnailUrl: 'https://images.pexels.com/photos/1024960/pexels-photo-1024960.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/1024960/pexels-photo-1024960.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      durationSeconds: 596,
      isSeries: false,
      ratingScore: 8.1,
      genreSlugs: ['romantis'],
    },
    {
      title: 'Neon City 2077',
      description: 'Di kota megapolis masa depan, seorang hacker menembus server rahasia yang mengancam umat manusia.',
      releaseYear: 2026,
      rating: 'PG-13',
      thumbnailUrl: 'https://images.pexels.com/photos/3075993/pexels-photo-3075993.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/3075993/pexels-photo-3075993.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      durationSeconds: 888,
      isSeries: false,
      ratingScore: 9.0,
      genreSlugs: ['scifi'],
    },
    {
      title: 'Puncak Terakhir',
      description: 'Perjuangan dramatis para pendaki menghadapi badai ekstrem demi menaklukkan puncak gunung tertinggi.',
      releaseYear: 2024,
      rating: 'PG',
      thumbnailUrl: 'https://images.pexels.com/photos/1278540/pexels-photo-1278540.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/1278540/pexels-photo-1278540.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      durationSeconds: 734,
      isSeries: false,
      ratingScore: 8.6,
      genreSlugs: ['petualangan'],
    },
    {
      title: 'Ketawa Sampai Pagi',
      description: 'Kumpulan cerita komedi segar tentang persahabatan absurd yang mengocok perut tiada henti.',
      releaseYear: 2025,
      rating: 'G',
      thumbnailUrl: 'https://images.pexels.com/photos/2346701/pexels-photo-2346701.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/2346701/pexels-photo-2346701.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      durationSeconds: 596,
      isSeries: false,
      ratingScore: 7.5,
      genreSlugs: ['komedi'],
    },
    {
      title: 'Detektif Bayangan',
      description: 'Seorang detektif veteran melacak pembunuh berantai misterius yang bergerak seperti bayangan.',
      releaseYear: 2024,
      rating: 'PG-13',
      thumbnailUrl: 'https://images.pexels.com/photos/7299454/pexels-photo-7299454.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/7299454/pexels-photo-7299454.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      durationSeconds: 888,
      isSeries: false,
      ratingScore: 8.9,
      genreSlugs: ['misteri'],
    },
    {
      title: 'Misi Terakhir',
      description: 'Operasi militer berbahaya di wilayah konflik bersenjata demi menyelamatkan sandera penting.',
      releaseYear: 2026,
      rating: 'R',
      thumbnailUrl: 'https://images.pexels.com/photos/23384428/pexels-photo-23384428.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/23384428/pexels-photo-23384428.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      durationSeconds: 734,
      isSeries: false,
      ratingScore: 8.2,
      genreSlugs: ['aksi'],
    },
    {
      title: 'Sprint',
      description: 'Perjalanan penuh inspirasi seorang pelari amatir menembus batas menuju olimpiade.',
      releaseYear: 2025,
      rating: 'G',
      thumbnailUrl: 'https://images.pexels.com/photos/26597326/pexels-photo-26597326.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/26597326/pexels-photo-26597326.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      durationSeconds: 596,
      isSeries: false,
      ratingScore: 7.9,
      genreSlugs: ['petualangan'],
    },
    {
      title: 'Ruang Gelap',
      description: 'Teror supranatural yang dialami sebuah keluarga setelah menempati rumah tua berhantu.',
      releaseYear: 2024,
      rating: 'R',
      thumbnailUrl: 'https://images.pexels.com/photos/5385543/pexels-photo-5385543.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/5385543/pexels-photo-5385543.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      durationSeconds: 888,
      isSeries: false,
      ratingScore: 8.0,
      genreSlugs: ['horor'],
    },
    {
      title: 'Panggung Mimpi',
      description: 'Seorang gadis desa berbakat berjuang merintis karir sebagai diva musikal di kota besar.',
      releaseYear: 2025,
      rating: 'PG',
      thumbnailUrl: 'https://images.pexels.com/photos/167605/pexels-photo-167605.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/167605/pexels-photo-167605.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      durationSeconds: 734,
      isSeries: false,
      ratingScore: 8.3,
      genreSlugs: ['musikal'],
    },
    {
      title: 'Kota Tanpa Hukum',
      description: 'Perebutan kekuasaan antar kartel kriminal di jalanan kota metropolitan yang kacau.',
      releaseYear: 2026,
      rating: 'R',
      thumbnailUrl: 'https://images.pexels.com/photos/12727656/pexels-photo-12727656.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/12727656/pexels-photo-12727656.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      durationSeconds: 888,
      isSeries: false,
      ratingScore: 8.7,
      genreSlugs: ['kriminal'],
    },
    {
      title: 'Zombie Apocalypse',
      description: 'Wabah virus misterius mengubah kota menjadi sarang mayat hidup yang menyerang manusia.',
      releaseYear: 2024,
      rating: 'R',
      thumbnailUrl: 'https://images.pexels.com/photos/5435551/pexels-photo-5435551.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/5435551/pexels-photo-5435551.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      durationSeconds: 596,
      isSeries: false,
      ratingScore: 7.2,
      genreSlugs: ['horor'],
    },
    {
      title: 'Koboi Senja',
      description: 'Petualangan koboi legendaris mengarungi padang pasir demi menuntut balas kematian sahabatnya.',
      releaseYear: 2023,
      rating: 'PG-13',
      thumbnailUrl: 'https://images.pexels.com/photos/33189000/pexels-photo-33189000.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/33189000/pexels-photo-33189000.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      durationSeconds: 734,
      isSeries: false,
      ratingScore: 8.5,
      genreSlugs: ['petualangan'],
    },
    {
      title: 'Agen Rahasia',
      description: 'Misi intelijen global mengungkap konspirasi internasional yang disamarkan.',
      releaseYear: 2025,
      rating: 'PG-13',
      thumbnailUrl: 'https://images.pexels.com/photos/24425381/pexels-photo-24425381.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/24425381/pexels-photo-24425381.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      durationSeconds: 888,
      isSeries: false,
      ratingScore: 8.8,
      genreSlugs: ['aksi'],
    },
    {
      title: 'Ring of Fire',
      description: 'Dua petarung bayaran bertemu di arena tarung bebas bawah tanah demi memperebutkan sabuk juara.',
      releaseYear: 2024,
      rating: 'R',
      thumbnailUrl: 'https://images.pexels.com/photos/4761613/pexels-photo-4761613.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/4761613/pexels-photo-4761613.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      durationSeconds: 734,
      isSeries: false,
      ratingScore: 7.6,
      genreSlugs: ['aksi'],
    },
    {
      title: 'Rumah Angker',
      description: 'Sebuah mansion bergaya Victorian yang kosong puluhan tahun menyimpan kutukan mistis.',
      releaseYear: 2023,
      rating: 'R',
      thumbnailUrl: 'https://images.pexels.com/photos/36938779/pexels-photo-36938779.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/36938779/pexels-photo-36938779.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      durationSeconds: 596,
      isSeries: false,
      ratingScore: 7.4,
      genreSlugs: ['horor'],
    },
    {
      title: 'Jalan Pulang',
      description: 'Dua sahabat lama bertemu kembali dalam perjalanan darat yang membuka lembaran cinta lama.',
      releaseYear: 2025,
      rating: 'G',
      thumbnailUrl: 'https://images.pexels.com/photos/36378106/pexels-photo-36378106.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/36378106/pexels-photo-36378106.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      durationSeconds: 888,
      isSeries: false,
      ratingScore: 8.0,
      genreSlugs: ['romantis'],
    },

    // --- 4 Premium FYC Movies ---
    {
      title: 'Kerajaan Naga',
      description: 'Kisah epik pertempuran para ksatria mempertahankan takhta kerajaan dari semburan api naga raksasa.',
      releaseYear: 2026,
      rating: 'PG-13',
      thumbnailUrl: 'https://images.pexels.com/photos/14746161/pexels-photo-14746161.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/14746161/pexels-photo-14746161.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      durationSeconds: 734,
      isSeries: false,
      ratingScore: 9.2,
      genreSlugs: ['fantasi'],
    },
    {
      title: 'Odyssey Luar Angkasa',
      description: 'Ekspedisi sains luar angkasa menembus galaksi baru untuk menemukan planet baru pengganti bumi.',
      releaseYear: 2025,
      rating: 'PG',
      thumbnailUrl: 'https://images.pexels.com/photos/2166/flight-sky-earth-space.jpg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/2166/flight-sky-earth-space.jpg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      durationSeconds: 888,
      isSeries: false,
      ratingScore: 8.8,
      genreSlugs: ['scifi'],
    },
    {
      title: 'Samurai Terakhir',
      description: 'Seorang ksatria legendaris bertarung demi kehormatan kekaisaran di masa transisi modern.',
      releaseYear: 2025,
      rating: 'R',
      thumbnailUrl: 'https://images.pexels.com/photos/14672272/pexels-photo-14672272.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/14672272/pexels-photo-14672272.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      durationSeconds: 734,
      isSeries: false,
      ratingScore: 9.0,
      genreSlugs: ['aksi'],
    },
    {
      title: 'Pencurian Sempurna',
      description: 'Rencana perampokan brilian jaringan brankas bank teraman dunia oleh tim spesialis elit.',
      releaseYear: 2026,
      rating: 'R',
      thumbnailUrl: 'https://images.pexels.com/photos/12651886/pexels-photo-12651886.jpeg?auto=compress&cs=tinysrgb&w=800',
      backdropUrl: 'https://images.pexels.com/photos/12651886/pexels-photo-12651886.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      durationSeconds: 596,
      isSeries: false,
      ratingScore: 8.5,
      genreSlugs: ['kriminal'],
    },
  ];

  for (const m of moviesData) {
    const { genreSlugs, ...movieInfo } = m;
    const content = await prisma.content.create({ data: movieInfo });
    
    // Create junction records
    for (const slug of genreSlugs) {
      if (genres[slug]) {
        await prisma.contentGenre.create({
          data: {
            contentId: content.id,
            genreId: genres[slug].id,
          },
        });
      }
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
      ratingScore: 8.7,
      genreSlugs: ['scifi'],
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
      ratingScore: 8.3,
      genreSlugs: ['petualangan'],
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
      if (genres[slug]) {
        await prisma.contentGenre.create({
          data: {
            contentId: content.id,
            genreId: genres[slug].id,
          },
        });
      }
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
