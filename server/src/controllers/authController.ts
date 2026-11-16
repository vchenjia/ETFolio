import { type Request, type Response } from 'express';
import { HydratedDocument } from 'mongoose';
import User, { type IUser, type IUserMethods } from '../models/user.model.js';
import { generateToken } from '../utils/jwt.js';
import Portfolio, { IPortfolio } from '../models/portfolio.model.js';

interface RegisterBody {
    username: string,
    email: string;
    password: string;
}

interface LoginBody {
    username: string,
    password: string;
}

export async function register(req: Request<{}, {}, RegisterBody>, res: Response) {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
        res.status(400).json({ message: "Field can not be empty" });
        return;
    }
    const isDuplicate = await User.findOne({ $or: [{ username }, { email }] }); // Either or (unique)
    if (isDuplicate) {
        res.status(409).json({ message: "Username / Email already being used" });
        return;
    }
    const newUser: HydratedDocument<IUser> = new User({ username, email, password });
    await newUser.save();
    const userPortfolio: HydratedDocument<IPortfolio> = new Portfolio({
        userId: newUser._id,
        positions: [],
    });
    await userPortfolio.save();
    const token = generateToken(newUser.id);
    res.cookie("access_token", token, { httpOnly: true, secure: true, sameSite: 'none', maxAge: 1000 * 60 * 60 * 24 * 1 });
    res.status(201).json({ message: "New user created succesfully" });
};

export async function login(req: Request<{}, {}, LoginBody>, res: Response) {
    const { username, password } = req.body;
    if (!username || !password) {
        res.status(400).json({ message: "Field can not be empty" });
        return;
    }
    const validUser: HydratedDocument<IUser, IUserMethods> | null = await User.findOne({ username });
    if (!validUser) {
        res.status(401).json({ message: "Username is incorrect. Please try again" });
        return;
    }
    const isMatch = await validUser.comparePassword(password);
    if (!isMatch) {
        res.status(401).json({ message: "Password is incorrect. Please try again" });
        return;
    }
    const token = generateToken(validUser.id);
    res.cookie("access_token", token, { httpOnly: true, secure: true, sameSite: 'none', maxAge: 1000 * 60 * 60 * 24 * 1 });
    res.status(200).json({ message: "User access successfully" });
};

export async function logout(_req: Request, res: Response) { 
    res.clearCookie('access_token');
    res.status(200).json({ message: 'Logged out successfully' });
};

export async function me(req: Request, res: Response) {
    res.status(200).json({ message: 'Authenticated', user: req.user })
};