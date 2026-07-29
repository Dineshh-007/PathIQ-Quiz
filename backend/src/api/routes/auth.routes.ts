import { Router } from 'express';
import { login, registerFaculty, registerStudent } from '../controllers/auth.controller';

const router = Router();

router.post('/login', login);
router.post('/register/faculty', registerFaculty);
router.post('/register/student', registerStudent);

export default router;
