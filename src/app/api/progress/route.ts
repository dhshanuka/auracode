import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Unauthorized user.' }, { status: 401 });
    }

    const { lessonId } = await request.json();

    if (!lessonId) {
      return NextResponse.json({ error: 'Missing required lessonId parameter.' }, { status: 400 });
    }

    // Find the user
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    // Find the lesson
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
    });

    if (!lesson) {
      return NextResponse.json({ error: 'Lesson not found.' }, { status: 404 });
    }

    // Check if progress already marked as completed
    const existingProgress = await prisma.progress.findUnique({
      where: {
        userId_lessonId: {
          userId: user.id,
          lessonId: lesson.id,
        },
      },
    });

    if (existingProgress && existingProgress.completed) {
      return NextResponse.json({
        message: 'Lesson already completed.',
        xpAwarded: 0,
        levelUp: false,
      });
    }

    // Transaction to update progress & award XP
    const result = await prisma.$transaction(async (tx) => {
      // Create or update progress record
      await tx.progress.upsert({
        where: {
          userId_lessonId: {
            userId: user.id,
            lessonId: lesson.id,
          },
        },
        create: {
          userId: user.id,
          lessonId: lesson.id,
          completed: true,
        },
        update: {
          completed: true,
        },
      });

      // Calculate XP addition
      const newXP = user.xp + lesson.xpReward;
      
      // Calculate level boundary. Each level takes level * 200 XP.
      // E.g. Level 1 -> level * 200 = 200 XP. Crossing it makes you Level 2.
      let newLevel = user.level;
      let tempXP = newXP;
      
      // Simple loop checking if XP is enough to level up
      // Level 1 needs 200 XP (0-200), Level 2 needs 400 XP (200-600), etc.
      // Let's use standard level formula: Level = Math.floor(XP / 200) + 1
      const calculatedLevel = Math.floor(newXP / 200) + 1;
      const levelUp = calculatedLevel > user.level;

      // Update User profile DB
      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: {
          xp: newXP,
          level: calculatedLevel,
        },
      });

      return {
        xpAwarded: lesson.xpReward,
        newTotalXP: updatedUser.xp,
        newLevel: updatedUser.level,
        levelUp,
      };
    });

    return NextResponse.json({
      message: 'Lesson progress saved!',
      xpAwarded: result.xpAwarded,
      newTotalXP: result.newTotalXP,
      newLevel: result.newLevel,
      levelUp: result.levelUp,
    });
  } catch (error: any) {
    console.error('Progress API Error:', error);
    return NextResponse.json({ error: 'Server error saving progress.' }, { status: 500 });
  }
}
