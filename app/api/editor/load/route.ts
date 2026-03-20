import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    const client = await clientPromise;
    const db = client.db('editor_db');

    if (id) {
      const layout = await db.collection('layouts').findOne({ _id: new ObjectId(id) });
      if (!layout) {
        return NextResponse.json({ error: 'Layout not found' }, { status: 404 });
      }
      return NextResponse.json(layout);
    } else {
      // Return all layouts (metadata only for list)
      const layouts = await db.collection('layouts')
        .find({})
        .project({ name: 1, createdAt: 1, updatedAt: 1 })
        .sort({ updatedAt: -1 })
        .toArray();
      return NextResponse.json(layouts);
    }
  } catch (error: any) {
    console.error('Load error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
