import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PagoCaja } from './entities/pago-caja.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([PagoCaja])],
  exports: [TypeOrmModule],
})
export class PagosModule {}
