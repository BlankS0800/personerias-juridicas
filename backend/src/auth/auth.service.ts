import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { RolUsuario } from '../common/enums/rol-usuario.enum.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario) private readonly usuarioRepo: Repository<Usuario>,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const usuario = await this.usuarioRepo.findOne({
      where: { email: dto.email.toLowerCase().trim() },
    });
    if (!usuario || !usuario.activo) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const valid = await bcrypt.compare(dto.password, usuario.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    return { token: this.signToken(usuario), usuario: this.sanitize(usuario) };
  }

  async register(dto: RegisterDto) {
    const normalizedEmail = dto.email.toLowerCase().trim();
    const exists = await this.usuarioRepo.findOne({ where: { email: normalizedEmail } });
    if (exists) {
      throw new ConflictException('El correo ya está registrado');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const usuario = this.usuarioRepo.create({
      nombre: dto.nombre.trim(),
      apellido: dto.apellido.trim(),
      email: normalizedEmail,
      passwordHash,
      ci: dto.ci?.trim() ?? null,
      celular: dto.celular?.trim() ?? null,
      rol: RolUsuario.USUARIO,
      activo: true,
    });
    await this.usuarioRepo.save(usuario);
    return { token: this.signToken(usuario), usuario: this.sanitize(usuario) };
  }

  async me(userId: string) {
    const usuario = await this.usuarioRepo.findOneOrFail({ where: { id: userId } });
    return this.sanitize(usuario);
  }

  async listDemoUsers() {
    const usuarios = await this.usuarioRepo.find({
      where: { activo: true },
      order: { rol: 'ASC', email: 'ASC' },
    });
    return usuarios
      .filter((u) => u.email.endsWith('@gadlp.gob.bo') || u.email.endsWith('@demo.bo'))
      .map((u) => this.sanitize(u));
  }

  private signToken(usuario: Usuario) {
    return this.jwtService.sign({
      sub: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
    });
  }

  private sanitize(u: Usuario) {
    const { passwordHash: _ignored, ...rest } = u;
    return rest;
  }
}
