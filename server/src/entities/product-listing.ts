import {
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

@Entity('product_listings')
@Unique(['marketplaceId', 'externalId'])
@Index('product_listings_product', ['productId'])
export class ProductListing {
  @PrimaryGeneratedColumn({type: 'integer'})
  id!: number

  @Column({type: 'integer', name: 'product_id'})
  productId!: number

  @Column({type: 'text', name: 'marketplace_id'})
  marketplaceId!: string

  @Column({type: 'text', name: 'external_id'})
  externalId!: string

  @ManyToOne(() => Product, {nullable: false})
  @JoinColumn({name: 'product_id'})
  product?: Product

  @ManyToOne(() => Marketplace, {nullable: false})
  @JoinColumn({name: 'marketplace_id'})
  marketplace?: Marketplace
}
