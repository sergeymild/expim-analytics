import {Column, Entity, PrimaryColumn} from 'typeorm'

@Entity('marketplaces')
export class Marketplace {
  @PrimaryColumn({type: 'text'})
  id!: string

  @Column({type: 'text'})
  name!: string
}
