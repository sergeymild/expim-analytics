import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn
} from 'typeorm'
import {Product} from './product.ts'

@Entity('purchases')
@Check(`quantity > 0`)
@Check(`unit_cost >= 0`)
@Index('purchases_product_date', ['productId', 'date'])
@Index('purchases_date', ['date'])
export class Purchase {
  @PrimaryGeneratedColumn({type: 'integer'})
  id!: number

  @Column({type: 'integer', name: 'product_id'})
  productId!: number

  @Column({type: 'text'})
  date!: string

  @Column({type: 'integer'})
  quantity!: number

  @Column({type: 'integer', name: 'unit_cost'})
  unitCost!: number

  @ManyToOne(() => Product, {nullable: false})
  @JoinColumn({name: 'product_id'})
  product?: Product
}
