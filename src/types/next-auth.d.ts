import "next-auth";

declare module "next-auth" {
  interface Session {
    accessToken: string;
    refreshToken: string;
    organizacaoId: string;
    role: string;
  }

  interface User {
    accessToken?: string;
    refreshToken?: string;
    organizacaoId?: string;
    role?: string;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    organizacaoId?: string;
    role?: string;
  }
}
