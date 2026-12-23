import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn
} from 'typeorm'
import {Purchase} from './purchase.ts'
import {Sale} from './sale.ts'

@Entity('fifo_allocations')
@Check(`quantity > 0`)
@Check(`unit_cost >= 0`)
@Index('fifo_allocations_sale', ['saleId'])
@Index('fifo_allocations_purchase', ['purchaseId', 'saleId', 'quantity'])
export class FifoAllocation {
  @PrimaryGeneratedColumn({type: 'integer'})
  id!: number

  @Column({type: 'integer', name: 'sale_id'})
  saleId!: number

  @Column({type: 'integer', name: 'purchase_id'})
  purchaseId!: number

  @Column({type: 'integer'})
  quantity!: number

  @Column({type: 'integer', name: 'unit_cost'})
  unitCost!: number

  @ManyToOne(() => Sale, {nullable: false})
  @JoinColumn({name: 'sale_id'})
  sale?: Sale

  @ManyToOne(() => Purchase, {nullable: false})
  @JoinColumn({name: 'purchase_id'})
  purchase?: Purchase
}
