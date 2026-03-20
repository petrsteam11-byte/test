import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

// GET /api/modules              → list all modules (metadata)
// GET /api/modules?id=xxx       → get one full module
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    const client = await clientPromise;
    const db = client.db('editor_db');

    if (id) {
      const module = await db.collection('modules').findOne({ _id: new ObjectId(id) });
      if (!module) {
        return NextResponse.json({ error: 'Module not found' }, { status: 404 });
      }
      return NextResponse.json(module);
    } else {
      const modules = await db.collection('modules')
        .find({})
        .project({ name: 1, type: 1, url: 1, accountIdentifier: 1, createdAt: 1, updatedAt: 1 })
        .sort({ updatedAt: -1 })
        .toArray();
      return NextResponse.json(modules);
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST /api/modules → create or update a module
// Body for code:  { id?, name, type: "code", accountIdentifier, html, css, js }
// Body for url:   { id?, name, type: "url",  accountIdentifier, url }
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, name, type, accountIdentifier, html, css, js, url } = body;

    if (!name || !type) {
      return NextResponse.json({ error: 'name and type are required' }, { status: 400 });
    }
    if (type !== 'code' && type !== 'url') {
      return NextResponse.json({ error: 'type must be "code" or "url"' }, { status: 400 });
    }
    if (type === 'url' && !url) {
      return NextResponse.json({ error: 'url is required for url modules' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db('editor_db');

    const doc: Record<string, any> = { name, type, updatedAt: new Date() };
    if (accountIdentifier) doc.accountIdentifier = accountIdentifier;
    if (type === 'code') {
      doc.html = html || '';
      doc.css  = css  || '';
      doc.js   = js   || '';
    } else {
      doc.url = url;
    }

    if (id) {
      await db.collection('modules').updateOne(
        { _id: new ObjectId(id) },
        { $set: doc }
      );
      return NextResponse.json({ message: 'Module updated', id });
    } else {
      doc.createdAt = new Date();
      const result = await db.collection('modules').insertOne(doc);
      return NextResponse.json({ message: 'Module created', id: result.insertedId });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE /api/modules?id=xxx
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'id is required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db('editor_db');
    await db.collection('modules').deleteOne({ _id: new ObjectId(id) });

    return NextResponse.json({ message: 'Module deleted' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
