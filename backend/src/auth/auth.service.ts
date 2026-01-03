import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async validateEntraIdUser(profile: any) {
    const { oid, preferred_username, name, email, roles } = profile;

    let user = await this.prisma.user.findUnique({
      where: { upn: preferred_username },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          upn: preferred_username,
          email: email,
          displayName: name,
          role: this.mapEntraIdRoleToAppRole(roles),
        },
      });
    }

    return user;
  }

  async login(user: any) {
    const payload = {
      sub: user.id,
      upn: user.upn,
      email: user.email,
      role: user.role,
      clinicScope: user.clinicScope,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        upn: user.upn,
        displayName: user.displayName,
        email: user.email,
        role: user.role,
        clinicScope: user.clinicScope,
      },
    };
  }

  private mapEntraIdRoleToAppRole(roles: string[]): string {
    if (!roles || roles.length === 0) return 'EMPLOYEE';
    
    const roleMap: Record<string, string> = {
      'Admin': 'ADMIN',
      'Recruiter': 'RECRUITER',
      'HR Manager': 'HR_MANAGER',
      'Clinic Manager': 'CLINIC_MANAGER',
      'Provider': 'PROVIDER',
      'Billing Clerk': 'BILLING_CLERK',
      'Finance Analyst': 'FINANCE_ANALYST',
      'Compliance Officer': 'COMPLIANCE_OFFICER',
    };

    for (const role of roles) {
      if (roleMap[role]) {
        return roleMap[role];
      }
    }

    return 'EMPLOYEE';
  }
}
