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

export const EXPENSE_TYPES = ['commission', 'logistics', 'ads'] as const

@Entity('expenses')
@Check(`type IN ('commission', 'logistics', 'ads')`)
@Check(`amount >= 0`)
@Index('expenses_sale', ['saleId', 'type', 'amount'])
export class Expense {
  @PrimaryGeneratedColumn({type: 'integer'})
  id!: number

  @Column({type: 'integer', name: 'sale_id'})
  saleId!: number

  @Column({type: 'text'})
  type!: (typeof EXPENSE_TYPES)[number]

  @Column({type: 'integer'})
  amount!: number

  @ManyToOne(() => Sale, {nullable: false})
  @JoinColumn({name: 'sale_id'})
  sale?: Sale
}
