import { Schema, model, Types } from 'mongoose';

export interface ITrade {
    portfolioId: Types.ObjectId;
    ticker: string;
    quantity: number;
    side: string;
    price: number;
    executedAt: Date;
}

const tradeSchema = new Schema<ITrade>({
    portfolioId: {
        type: Schema.Types.ObjectId,
        ref: 'Portfolio',
        required: true
    },
    ticker: {
        type: String,
        required: true,
        trim: true,
        uppercase: true,
    },
    quantity: {
        type: Number,
        required: true,
        min: 0,
    },
    price: {
        type: Number,
        required: true,
        min: 0,
    },
    side: {
        type: String,
        enum: ['buy', 'sell'],
        required: true,
    },
    executedAt: {
        type: Date,
        default: Date.now,
    }
})

const Trade = model<ITrade>('Trade', tradeSchema);

export default Trade;