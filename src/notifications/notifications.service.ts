import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { RejectNotificationDto } from './dto/reject-notification.dto';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async getById(userId: string, id: string) {
    const notification = await this.prisma.notification.findUnique({
      where: {
        id,
        recipientId: userId,
      },
    });

    if (!notification) {
      throw new NotFoundException('Not found');
    }

    return notification;
  }

  async see(userId: string) {
    const updated = await this.prisma.notification.updateMany({
      where: {
        // Previously this filtered by `projectId: userId`, which never
        // matched the caller's notifications, so nothing was ever
        // marked as seen.
        recipientId: userId,
      },
      data: {
        hasSeen: true,
      },
    });

    return updated;
  }

  async getAll(userId: string) {
    return await this.prisma.notification.findMany({
      where: {
        recipientId: userId,
      },
      orderBy: {
        createdAt: 'asc',
      },
      include: {
        owner: {
          select: {
            email: true,
            fullName: true,
            id: true,
            imgLink: true,
            // Do not include all of the owner's projects here; that
            // leaked projects the recipient has no access to.
          },
        },
      },
    });
  }

  async createInvitation(dto: CreateNotificationDto, ownerId: string) {
    if (dto.recipientId === ownerId) {
      throw new BadRequestException('You cannot invite yourself');
    }

    const recipient = await this.prisma.user.findUnique({
      where: { id: dto.recipientId },
      select: { id: true },
    });

    if (!recipient) {
      throw new NotFoundException('Recipient not found');
    }

    if (dto.projectId) {
      // Only someone with access to the project may invite others to it.
      const project = await this.prisma.project.findFirst({
        where: {
          id: dto.projectId,
          OR: [
            { userId: ownerId },
            { members: { some: { userId: ownerId } } },
          ],
        },
        select: { id: true },
      });

      if (!project) {
        throw new NotFoundException('Project not found');
      }

      const alreadyMember = await this.prisma.member.findFirst({
        where: { projectId: dto.projectId, userId: dto.recipientId },
        select: { id: true },
      });

      if (alreadyMember) {
        throw new BadRequestException(
          'Recipient is already a member of this project',
        );
      }

      const duplicate = await this.prisma.notification.findFirst({
        where: {
          type: 'Invitation',
          projectId: dto.projectId,
          recipientId: dto.recipientId,
        },
        select: { id: true },
      });

      if (duplicate) {
        throw new BadRequestException(
          'Recipient already has a pending invitation to this project',
        );
      }
    }

    const newNotification = await this.prisma.notification.create({
      data: {
        content: dto.content,
        type: 'Invitation',
        projectId: dto.projectId,
        owner: {
          connect: {
            id: ownerId,
          },
        },
        recipient: {
          connect: {
            id: dto.recipientId,
          },
        },
      },
    });

    return newNotification;
  }

  async rejectInvitation(dto: RejectNotificationDto, currentUserId: string) {
    // The recipient is the authenticated caller, not a value from the
    // request body: previously anyone could reject (and delete) another
    // user's invitation by putting their id in the body.
    const notification = await this.getById(currentUserId, dto.id);

    await this.delete(currentUserId, dto.id);

    const rejected = await this.prisma.notification.create({
      data: {
        recipient: {
          connect: {
            // Derive the original inviter from the notification itself
            // instead of trusting `ownerId` from the body.
            id: notification.ownerId,
          },
        },
        type: 'RejectInvitation',
        content: 'Your invitation has been rejected',
        projectId: notification.projectId,
        owner: {
          connect: {
            id: currentUserId,
          },
        },
      },
    });

    return rejected;
  }

  async delete(userId: string, id: string) {
    const notification = await this.getById(userId, id);

    const deleted = await this.prisma.notification.delete({
      where: {
        id: notification.id,
        recipientId: notification.recipientId,
      },
    });

    return {
      deleted,
      message: 'Successfully deleted',
    };
  }
}
