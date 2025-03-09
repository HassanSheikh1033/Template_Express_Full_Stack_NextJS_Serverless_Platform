'use server';

import { connectToDatabase } from '../mongodb';
import User from '../models/user.schema';

connectToDatabase();

interface AuthResponse {
  success: boolean;
  user?: { id: string; fullname: string; email: string, password: string, avatar?: string, role?: string };
  message?: string;
}

export async function register(
  email: string,
  password: string,
  fullname: string,
): Promise<AuthResponse> {
  try {
    const user = await User.create({
      fullname,
      email,
      password,
    });

    return {
      success: true,
      user: {
        id: user._id.toString(),
        fullname: user.fullname,
        password: user.password,  
        email: user.email,
        avatar: user.avatar || '',
        role: user.role
      },
    };
  } catch (error: any) {
    return { success: false, message: error.message || 'Registration failed' };
  }
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return { success: false, message: 'Invalid email or password' };
    }

    // Use comparePassword method to verify the entered password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      console.log('Password is incorrect');
      return { success: false, message: 'Invalid email or password' };
    }
    console.log('Password is valid');

    return {
      success: true,
      user: {
        id: user._id.toString(),
        fullname: user.fullname,
        password: user.password,  // You may choose to exclude the password here for security
        email: user.email,
        avatar: user.avatar || '',
        role: user.role
      },
    };
  } catch (error: any) {
    return { success: false, message: error.message || 'Login failed' };
  }
}


export async function updateUser(userId: string, updates: { fullname?: string; email?: string; avatar?: string; password?: string }): Promise<AuthResponse> {
  try {
    console.log("Updating user with ID:", userId);
    console.log("Updates:", updates);

    if (updates.password) {
      updates.password = updates.password; 
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    console.log("Updated user:", user);

    if (!user) {
      return { success: false, message: 'User not found' };
    }

    return {
      success: true,
      user: {
        id: user._id.toString(),
        fullname: user.fullname,
        password: user.password, 
        email: user.email,
        avatar: user.avatar || '',
        role: user.role
      },
    };
  } catch (error: any) {
    console.error("Error updating user:", error);
    return { success: false, message: error.message || 'Update failed' };
  }
}

export async function getUserById(userId: string): Promise<AuthResponse> {
  try {
    const user = await User.findById(userId);
    if (!user) {
      return { success: false, message: 'User not found' };
    }

    return {
      success: true,
      user: {
        id: user._id.toString(),
        fullname: user.fullname,
        password: user.password, 
        email: user.email,
        avatar: user.avatar || '',
        role: user.role
      },
    };
  } catch (error: any) {
    return { success: false, message: error.message || 'Error fetching user' };
  }
}

