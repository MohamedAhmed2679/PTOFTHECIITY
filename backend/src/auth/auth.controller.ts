import { Controller, Get, Post, UseGuards, Req, Res } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Get('login')
  @UseGuards(AuthGuard('entra-id'))
  async login() {
    // Initiates OIDC flow
  }

  @Get('callback')
  @UseGuards(AuthGuard('entra-id'))
  async callback(@Req() req, @Res() res) {
    const loginResult = await this.authService.login(req.user);
    
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(`${frontendUrl}/auth/callback?token=${loginResult.access_token}`);
  }

  @Post('logout')
  async logout(@Res() res) {
    const postLogoutUri = process.env.ENTRA_POST_LOGOUT_REDIRECT_URI;
    res.json({ logoutUrl: postLogoutUri });
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  async getProfile(@Req() req) {
    return req.user;
  }
}
