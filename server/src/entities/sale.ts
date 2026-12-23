import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique
} from 'typeorm'
import {Marketplace} from './marketplace.ts'
import {Product} from './product.ts'

@Entity('sales')
@Unique(['marketplaceId', 'externalId'])
@Check(`quantity > 0`)
@Check(`unit_price >= 0`)
@Index('sales_product_date', ['productId', 'date'])
@Index('sales_marketplace', ['marketplaceId'])
@Index('sales_date', ['date'])
export class Sale {
  @PrimaryGeneratedColumn({type: 'integer'})
  id!: number

  @Column({type: 'integer', name: 'product_id'})
  productId!: number

  @Column({type: 'text', name: 'marketplace_id'})
  marketplaceId!: string

  @Column({type: 'text', name: 'external_id', nullable: true})
  externalId!: string | null

  @Column({type: 'text'})
  date!: string

  @Column({type: 'integer'})
  quantity!: number

  @Column({type: 'integer', name: 'unit_price'})
  unitPrice!: number

  @ManyToOne(() => Product, {nullable: false})
  @JoinColumn({name: 'product_id'})
  product?: Product

  @ManyToOne(() => Marketplace, {nullable: false})
  @JoinColumn({name: 'marketplace_id'})
  marketplace?: Marketplace
}
