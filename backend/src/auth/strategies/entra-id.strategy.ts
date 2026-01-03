import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { BearerStrategy } from 'passport-azure-ad';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

@Injectable()
export class EntraIdStrategy extends PassportStrategy(BearerStrategy, 'entra-id') {
  constructor(
    private configService: ConfigService,
    private authService: AuthService,
  ) {
    super({
      identityMetadata: `${configService.get('ENTRA_AUTHORITY')}/v2.0/.well-known/openid-configuration`,
      clientID: configService.get('ENTRA_CLIENT_ID'),
      audience: configService.get('ENTRA_CLIENT_ID'),
      validateIssuer: true,
      passReqToCallback: false,
      scope: ['openid', 'profile', 'email'],
    });
  }

  async validate(profile: any) {
    return this.authService.validateEntraIdUser(profile);
  }
}
