import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn
} from 'typeorm'
import {Sale} from './sale.ts'

@Entity('returns')
@Check(`quantity > 0`)
@Check(`amount >= 0`)
@Index('returns_sale', ['saleId'])
@Index('returns_date', ['date'])
export class Return {
  @PrimaryGeneratedColumn({type: 'integer'})
  id!: number

  @Column({type: 'integer', name: 'sale_id'})
  saleId!: number

  @Column({type: 'text', name: 'external_id', nullable: true})
  externalId!: string | null

  @Column({type: 'text'})
  date!: string

  @Column({type: 'integer'})
  quantity!: number

  @Column({type: 'integer'})
  amount!: number

  @ManyToOne(() => Sale, {nullable: false})
  @JoinColumn({name: 'sale_id'})
  sale?: Sale
}
