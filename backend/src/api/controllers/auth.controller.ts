import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../../config/prisma';
import { hashPassword, comparePassword } from '../../utils/hash';
import { generateToken } from '../../utils/jwt';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid credentials or account disabled' });
    }

    const isValid = await comparePassword(password, user.password);

    if (!isValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken({ id: user.id, role: user.role });

    return res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: error.errors });
    }
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const registerFacultySchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(2),
  department: z.string().optional(),
});

export const registerFaculty = async (req: Request, res: Response) => {
  try {
    const data = registerFacultySchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        role: 'FACULTY',
        facultyProfile: {
          create: {
            department: data.department,
          }
        }
      },
      include: {
        facultyProfile: true
      }
    });

    return res.status(201).json({
      message: 'Faculty registered successfully',
      user: { id: user.id, email: user.email, name: user.name, role: user.role }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: error.errors });
    }
    console.error('Register Faculty error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const registerStudentSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(2),
  enrollmentNo: z.string().min(1),
  classId: z.string().optional(),
});

export const registerStudent = async (req: Request, res: Response) => {
  try {
    const data = registerStudentSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const existingStudent = await prisma.student.findUnique({ where: { enrollmentNo: data.enrollmentNo } });
    if (existingStudent) {
      return res.status(400).json({ message: 'Enrollment number already registered' });
    }

    const hashedPassword = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        role: 'STUDENT',
        studentProfile: {
          create: {
            enrollmentNo: data.enrollmentNo,
            classId: data.classId,
          }
        }
      },
      include: {
        studentProfile: true
      }
    });

    return res.status(201).json({
      message: 'Student registered successfully',
      user: { id: user.id, email: user.email, name: user.name, role: user.role }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: error.errors });
    }
    console.error('Register Student error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};
