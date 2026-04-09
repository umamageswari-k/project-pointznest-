
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
    try {
        const mongoURI =
            process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pointznest';

        await mongoose.connect(mongoURI);
        console.log('✅ MongoDB Connected to pointznest');

        // Ensure DB connection exists before accessing
        if (!mongoose.connection.db) {
            console.warn("⚠️ Database connection not ready yet.");
            return;
        }

        // SELF-HEALING: Fix hotel_id index
        try {
            const db = mongoose.connection.db;
            const hotels = db.collection('hotels');
            const indexes = await hotels.indexes();

            for (const idx of indexes) {
                if (idx.key && idx.key.hotel_id) {
                    console.log(
                        `[Auto-Fix] Dropping existing index on hotel_id: ${idx.name}`
                    );
                    await hotels.dropIndex(idx.name);
                    console.log(`[Auto-Fix] Dropped index: ${idx.name}`);
                }
            }
        } catch (idxErr) {
            console.warn(
                "[Auto-Fix] Error checking/dropping indexes (may be fine):",
                idxErr
            );
        }

    } catch (err: any) {
        console.error('❌ MongoDB Connection Error:', err.message);
        process.exit(1);
    }
};

export default connectDB;