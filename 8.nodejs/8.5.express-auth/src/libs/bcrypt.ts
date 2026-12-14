import bcrypt from "bcrypt";
const saltRounds = 12;
export const hashPassword = (password: string) => {
    return bcrypt.hashSync(password, saltRounds);
}

export const verifyPassword = (password: string, hashed: string) => {
    return bcrypt.compareSync(password, hashed);
}