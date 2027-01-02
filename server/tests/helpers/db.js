import mongoose from 'mongoose';

/**
 * Connects Mongoose to an isolated test database for real MongoDB integration tests.
 * - Uses TEST_MONGODB_URI when provided (e.g. GitHub Actions mongo service).
 * - Otherwise uses an ephemeral local DB (`sdwa_test_int_<ts>_<pid>`) on 127.0.0.1:27017.
 * - NEVER touches `sdwa_dev_local` or any non-localhost URI unless TEST_MONGODB_URI is explicitly set.
 */
export async function connectTestDb() {
    const customUri = process.env.TEST_MONGODB_URI?.trim();
    const ephemeralName = `sdwa_test_int_${Date.now()}_${process.pid}`;
    const uri = customUri || `mongodb://127.0.0.1:27017/${ephemeralName}`;

    if (/sdwa_dev_local/i.test(uri)) {
        throw new Error('Refusing to run integration tests against sdwa_dev_local');
    }
    if (!customUri && !/^mongodb:\/\/127\.0\.0\.1:27017\/sdwa_test_int_/i.test(uri)) {
        throw new Error('Unexpected default test database URI');
    }

    await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
    return {
        dbName: mongoose.connection.name,
        async clearAll() {
            const collections = await mongoose.connection.db.collections();
            for (const col of collections) {
                await col.deleteMany({});
            }
        },
        async disconnectAndDrop() {
            if (mongoose.connection.readyState === 1) {
                if (/^sdwa_test_int_|sdwa_ci_test/i.test(mongoose.connection.name)) {
                    await mongoose.connection.db.dropDatabase();
                }
                await mongoose.disconnect();
            }
        },
    };
}

/**
 * Removes all test documents across standard SDWA collections without dropping indexes.
 */
export async function clearCollections(models) {
    for (const Model of models) {
        await Model.deleteMany({});
    }
}
