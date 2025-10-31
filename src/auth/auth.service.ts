import { Injectable, UnauthorizedException, UseGuards } from '@nestjs/common';
import { UsersService } from 'src/user/user.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthGuard } from '@nestjs/passport';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
    private tokenBlacklist = new Set<string>();
  // Only ONE declaration – injected via constructor
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService
  ) {}

  // ──────────────────────────────
  //  LOGIN VALIDATION
  // ──────────────────────────────
 async validateUser(email: string, password: string): Promise<any> {
  const user = await this.usersService.findOne(email); // ← use email
  if (user && (await bcrypt.compare(password, user.password))) {
    const { password, ...result } = user;
    return result;
  }
  return null;
}

async login(loginDto: LoginDto) {
    console.log(`${loginDto.email} ${loginDto.password
        
        }`)
  const user = await this.validateUser(loginDto.email, loginDto.password);
  if (!user) throw new UnauthorizedException('Invalid credentials');

  const payload = {
    email: user.email,
    sub: user._id,
    role: user.role,
  };
  return {
    access_token: this.jwtService.sign(payload),
  };
}

  // ──────────────────────────────
  //  LOGOUT (BLACKLIST)
  // ──────────────────────────────
  async logout(token: string): Promise<{ message: string }> {
    const jwtToken = token.startsWith('Bearer ') ? token.slice(7) : token;

    const decoded = this.jwtService.decode(jwtToken) as any;
    if (!decoded?.exp) {
      throw new UnauthorizedException('Invalid token');
    }

    const expiresIn = decoded.exp * 1000 - Date.now();
    if (expiresIn > 0) {
      this.tokenBlacklist.add(jwtToken);
      setTimeout(() => this.tokenBlacklist.delete(jwtToken), expiresIn);
    }

    return { message: 'Logged out successfully' };
  }

  // ──────────────────────────────
  //  BLACKLIST CHECK
  // ──────────────────────────────
  isTokenBlacklisted(token: string): boolean {
    const jwtToken = token.startsWith('Bearer ') ? token.slice(7) : token;
    return this.tokenBlacklist.has(jwtToken);
  }
}