import {
  ExtractJwt,
  Strategy,
} from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../../user/user.service';
import { AuthService } from '../../auth/auth.service';
import { Request } from 'express';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private authService: AuthService,
    private usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: 'fjdskfjdsi', // <-- use env var in prod
      passReqToCallback: true,        // <-- we need the request
    });
  }

  /** req is the Express request, payload is decoded JWT */
  async validate(req: Request, payload: any) {
    const rawToken = req.headers.authorization;

    // ---- BLACKLIST CHECK ----
    if (this.authService.isTokenBlacklisted(rawToken as string)) {
      throw new UnauthorizedException('Token has been invalidated (logged out)');
    }

    // ---- FETCH USER WITH POPULATED ROLE + PERMISSIONS ----
    const user = await this.usersService.findOnePopulated(payload.sub);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Return what will be attached to `request.user`
    return {
      userId: user._id,
      email: user.email,
      role: user.role, // <-- contains populated permissions array
    };
  }
}