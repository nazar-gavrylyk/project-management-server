import { Module } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ProjectModule } from './project/project.module';
import { StatisticsModule } from './statistics/statistics.module';
import { FilesModule } from './files/files.module';
import { TasksModule } from './tasks/tasks.module';
import { SubTaskModule } from './sub_task/sub_task.module';
import { NotificationsModule } from './notifications/notifications.module';
import { MailerModule } from '@nestjs-modules/mailer';
import { PugAdapter } from '@nestjs-modules/mailer/dist/adapters/pug.adapter';
import { google } from 'googleapis';
import { NodemailerModule } from './nodemailer/nodemailer.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    UserModule,
    AuthModule,
    ProjectModule,
    StatisticsModule,
    FilesModule,
    TasksModule,
    SubTaskModule,
    NotificationsModule,
    // Configure the mailer asynchronously through ConfigService.
    // Previously the OAuth2 client was created at module load time -
    // before ConfigModule had loaded `.env`, so the credentials were
    // undefined - and the un-awaited getAccessToken() promise itself
    // was passed as the transport's accessToken.
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const clientId = configService.get<string>('CLIENT_ID');
        const clientSecret = configService.get<string>('CLIENT_SECRET');
        const refreshToken = configService.get<string>('REFRESH_TOKEN');

        let accessToken: string | undefined;

        if (clientId && clientSecret && refreshToken) {
          const oauth2Client = new google.auth.OAuth2(
            clientId,
            clientSecret,
            'https://developers.google.com/oauthplayground',
          );

          oauth2Client.setCredentials({
            refresh_token: refreshToken,
          });

          try {
            const { token } = await oauth2Client.getAccessToken();
            accessToken = token ?? undefined;
          } catch {
            accessToken = undefined;
          }
        }

        return {
          transport: {
            host: 'smtp.gmail.com',
            port: 465,
            secure: true,
            auth: {
              type: 'OAuth2',
              user: configService.get<string>('USER_EMAIL_SENDER'),
              clientId,
              clientSecret,
              refreshToken,
              accessToken,
            },
          },
          defaults: {
            from: '"nest-modules" <modules@nestjs.com>',
          },
          preview: false,
          template: {
            dir: __dirname + '/templates',
            adapter: new PugAdapter(),
            options: {
              strict: true,
            },
          },
        };
      },
    }),
    NodemailerModule,
  ],
  controllers: [],
  providers: [PrismaService],
})
export class AppModule {}
