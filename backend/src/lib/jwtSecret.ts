const secret = process.env.JWT_SECRET

if(!secret) {
  throw new Error("JWT_SECRET não está definido no .env")
}

export const JWT_SECRET: string = secret;