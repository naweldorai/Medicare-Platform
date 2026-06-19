import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: 'super_secret_jwt_key_change_en_prod',
    });
  }

  async validate(payload: any) {
    console.log('JWT payload:', payload);
    const user = await this.userRepo.findOne({ where: { id: payload.sub } });
    console.log('User found:', user);
    if (!user || !user.isActive) throw new UnauthorizedException();
    return user;
  }
}