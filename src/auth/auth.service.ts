import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { LoginDto, RegisterDto, VerifyDto } from './dto/create-auth.dto';
import { InjectModel } from '@nestjs/sequelize';
import { Auth } from './entities/auth.entity';
import * as bcrypt from "bcrypt";
import * as nodemailer from "nodemailer";
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  private transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "alisherabror2023@gmail.com",
      pass: process.env.APP_KEY
    }
  });

  constructor(@InjectModel(Auth) private authModel: typeof Auth,
    private jwtService: JwtService
  ) { }

  //////////////////////////////////////////////////////////////////register

  async register(registerDto: RegisterDto): Promise<{ message: string }> {
    const { username, email, password } = registerDto;

    const user = await this.authModel.findOne({ where: { email } });
    if (user) throw new BadRequestException("User already exists");

    const hashPassword = await bcrypt.hash(password, 12);

    const randomNumber = Array.from({ length: 6 }, () => Math.floor(Math.random() * 10)).join("");

    const otpTime = Date.now() + 120000;

    await this.authModel.create({
      username,
      email,
      password: hashPassword,
      otp: randomNumber,
      otp_time: otpTime
    });

    await this.transporter.sendMail({
      from: "alisherabror2023@gmail.com",
      to: email,
      subject: "lesson",
      text: "prosti",
      html: `<b>${randomNumber}</b>`
    });

    return { message: "Registered please check your email." };
  }

  //////////////////////////////////////////////////////////////////verify 
  async verify(verifyDto: VerifyDto): Promise<{ message: string }> {
    const { email, otp } = verifyDto;

    const user = await this.authModel.findOne({ where: { email } })
    if (!user) throw new BadRequestException("User not found")

    const now = Date.now()

    if (user.dataValues.otp_time < now) {
      throw new UnauthorizedException("otp time expired")
    }

    if (String(user.dataValues.otp) !== String(otp)) {
      throw new UnauthorizedException("wrong otp")
    }

    await user.update({ isVerified: true, otp: null });

    return { message: "Registered please check your email." }
  }



  //////////////////////////////////////////////////////////////////login

  async login(loginDto: LoginDto): Promise<{ message: string } | { access_token }> {
    const { email, password } = loginDto;

    const user = await this.authModel.findOne({ where: { email } });

    if (!user) throw new BadRequestException("User not found");

    const isMatch = await bcrypt.compare(password, user.dataValues.password);

    if (isMatch && user.dataValues.isVerified) {
      const payload = { sub: user.id, role: user.dataValues.role };
      return {
        access_token: await this.jwtService.signAsync(payload),
      };
    } else {
      throw new UnauthorizedException("wrong pasword or unaccepted user")
    }
  }
}

