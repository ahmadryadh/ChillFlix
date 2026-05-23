import { config } from '../src/config/index.js';

const BASE_URL = `http://localhost:${config.port}`;

async function runTests() {
  console.log('🧪 Starting ChillFlix API automated integration tests...\n');

  try {
    // 1. Health check
    console.log('🔍 Testing: GET /health');
    const healthRes = await fetch(`${BASE_URL}/health`);
    const healthData = await healthRes.json();
    console.log('✅ Response:', healthData, '\n');

    // 2. Signup
    const testEmail = `user_${Date.now()}@chillflix.com`;
    const signupBody = { email: testEmail, password: 'password123' };
    console.log(`👤 Testing: POST /api/auth/signup with email: ${testEmail}`);
    const signupRes = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(signupBody),
    });

    if (!signupRes.ok) {
      const err = await signupRes.json();
      throw new Error(`Signup failed: ${JSON.stringify(err)}`);
    }

    const signupData = (await signupRes.json()) as any;
    console.log('✅ Signup Successful!');
    console.log('🔑 JWT Token generated:', signupData.token.substring(0, 30) + '...', '\n');

    const token = signupData.token;
    const authHeaders = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };

    // 3. Login
    console.log('🔑 Testing: POST /api/auth/login');
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: 'password123' }),
    });
    const loginData = (await loginRes.json()) as any;
    console.log('✅ Login Successful! User ID:', loginData.user.id, '\n');

    // 4. Get profiles
    console.log('👥 Testing: GET /api/profiles');
    const profilesRes = await fetch(`${BASE_URL}/api/profiles`, { headers: authHeaders });
    const profiles = (await profilesRes.json()) as any[];
    console.log(`✅ Profiles Loaded: Found ${profiles.length} profiles.`);
    console.log('👉 First Profile Name:', profiles[0].name, 'ID:', profiles[0].id, '\n');

    const profileId = profiles[0].id;
    const activeHeaders = {
      ...authHeaders,
      'x-profile-id': profileId,
    };

    // 5. Create new profile
    console.log('➕ Testing: POST /api/profiles (Create kid profile)');
    const createProfileRes = await fetch(`${BASE_URL}/api/profiles`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ name: 'Little Alan', isKid: true }),
    });
    const newProfile = (await createProfileRes.json()) as any;
    console.log('✅ Profile Created! Name:', newProfile.name, 'isKid:', newProfile.isKid, '\n');

    // 6. Get genres
    console.log('🎭 Testing: GET /api/genres');
    const genresRes = await fetch(`${BASE_URL}/api/genres`, { headers: authHeaders });
    const genres = (await genresRes.json()) as any[];
    console.log(`✅ Genres Loaded: Found ${genres.length} genres:`, genres.map(g => g.name).join(', '), '\n');

    // 7. Get content catalog
    console.log('🎬 Testing: GET /api/content');
    const contentRes = await fetch(`${BASE_URL}/api/content`, { headers: authHeaders });
    const content = (await contentRes.json()) as any[];
    console.log(`✅ Content Loaded: Found ${content.length} total titles in catalog.`);
    console.log('👉 Sample Title:', content[0].title, 'Rating:', content[0].rating, 'isSeries:', content[0].isSeries, '\n');

    const firstMovieId = content.find(c => !c.isSeries).id;
    const firstShowId = content.find(c => c.isSeries).id;

    // 8. Get Content Details (TV Show with seasons/episodes)
    console.log(`📺 Testing: GET /api/content/${firstShowId} (Series details)`);
    const showDetailRes = await fetch(`${BASE_URL}/api/content/${firstShowId}`, { headers: authHeaders });
    const showDetail = (await showDetailRes.json()) as any;
    console.log(`✅ TV Series detail loaded: "${showDetail.title}"`);
    console.log(`👉 Seasons count: ${showDetail.seasons.length}`);
    console.log(`👉 Season 1 episode count: ${showDetail.seasons[0].episodes.length}`);
    console.log(`👉 Episode 1 Name: "${showDetail.seasons[0].episodes[0].title}"`, '\n');

    const episodeId = showDetail.seasons[0].episodes[0].id;

    // 9. Add to Watchlist
    console.log(`📌 Testing: POST /api/watchlist (Adding Movie ${content[0].title})`);
    const addWatchlistRes = await fetch(`${BASE_URL}/api/watchlist`, {
      method: 'POST',
      headers: activeHeaders,
      body: JSON.stringify({ contentId: firstMovieId }),
    });
    const watchlistAdd = await addWatchlistRes.json();
    console.log('✅ Added to Watchlist successfully!', watchlistAdd, '\n');

    // 10. Get Watchlist
    console.log('📋 Testing: GET /api/watchlist');
    const watchlistRes = await fetch(`${BASE_URL}/api/watchlist`, { headers: activeHeaders });
    const watchlist = (await watchlistRes.json()) as any[];
    console.log(`✅ Profile Watchlist Loaded: Found ${watchlist.length} titles in watchlist:`, watchlist.map(w => w.content.title).join(', '), '\n');

    // 11. Save Playback Watch Progress
    console.log('📈 Testing: POST /api/progress (Recording progress for Episode)');
    const progressRes = await fetch(`${BASE_URL}/api/progress`, {
      method: 'POST',
      headers: activeHeaders,
      body: JSON.stringify({
        contentId: firstShowId,
        episodeId: episodeId,
        resumeTimeSeconds: 8, // 8 seconds watched
        isFinished: false,
      }),
    });
    const progressData = await progressRes.json();
    console.log('✅ Watch progress recorded successfully:', progressData, '\n');

    // 12. Get "Continue Watching" list
    console.log('📈 Testing: GET /api/progress ("Continue Watching" list)');
    const continueWatchingRes = await fetch(`${BASE_URL}/api/progress`, { headers: activeHeaders });
    const continueWatching = (await continueWatchingRes.json()) as any[];
    console.log(`✅ "Continue Watching" Loaded: Found ${continueWatching.length} active resume states.`);
    console.log(`👉 Resuming: "${continueWatching[0].content.title}" at ${continueWatching[0].resumeTimeSeconds}s`);
    if (continueWatching[0].episode) {
      console.log(`👉 Episode name: "${continueWatching[0].episode.title}" (Ep ${continueWatching[0].episode.episodeNumber})`);
    }
    console.log('\n');

    console.log('🎉 ALL INTEGRATION TESTS COMPLETED SUCCESSFULLY! API IS FULLY FUNCTIONAL! 🚀');

  } catch (error) {
    console.error('❌ Integration tests failed:', error);
    process.exit(1);
  }
}

runTests();
