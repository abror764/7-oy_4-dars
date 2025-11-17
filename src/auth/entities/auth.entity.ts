import { DataTypes } from "sequelize";
import { Column, Model, Table } from "sequelize-typescript";
import { Role } from "src/shared/constants/role.enum";

@Table({ tableName: 'auth' })
export class Auth extends Model {
    @Column({
        type: DataTypes.STRING,
        allowNull: false
    })
    username;

    @Column({
        type: DataTypes.STRING,
        allowNull: false
    })
    email;

    @Column({
        type: DataTypes.STRING,
        allowNull: false
    })
    password;

    @Column({
        type: DataTypes.ENUM(...Object.keys(Role)),
        allowNull: true,
        defaultValue: Role.User
    })
    role: Role;

    @Column({
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: true
    })
    isVerified;

    @Column({
        type: DataTypes.INTEGER
    })
    otp;

    @Column({
        type: DataTypes.BIGINT
    })
    otp_time;
}
