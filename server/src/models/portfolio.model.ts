import { Schema, model, Types } from 'mongoose';

export const DEFAULT_STARTING_CASH = 10000;

export interface IPosition {
    ticker: string;
    quantity: number;
    averageCost: number;
}

export interface IPortfolio {
    userId: Types.ObjectId;
    cash: number;
    positions: IPosition[];
}

const positionSchema = new Schema<IPosition>({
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
    averageCost: {
        type: Number,
        required: true,
        min: 0,
    }
},
    {
        _id: false
    })

const portfolioSchema = new Schema<IPortfolio>({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        unique: true,
        required: true,
    },
    cash: {
        type: Number,
        required: true,
        min: 0,
        default: DEFAULT_STARTING_CASH,
    },
    positions: {
        type: [positionSchema],
        required: true,
    }
})

const Portfolio = model<IPortfolio>('Portfolio', portfolioSchema);

export default Portfolio;