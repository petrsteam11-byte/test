import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, data, name } = body;

    if (!data) {
      return NextResponse.json({ error: 'Data is required' }, { status: 400 });
    }

    console.log('API Save route called for:', name, id ? `(ID: ${id})` : '(New)');

    let client;
    try {
      client = await clientPromise;
    } catch (dbError: any) {
      console.error('Database connection error:', dbError);
      return NextResponse.json({ error: 'Database connection failed: ' + dbError.message }, { status: 503 });
    }

    const db = client.db('editor_db');

    // Convert class instances to plain objects for MongoDB
    const plainData = JSON.parse(JSON.stringify(data));

    let result;
    if (id) {
      // Update existing document
      result = await db.collection('layouts').updateOne(
        { _id: new ObjectId(id) },
        {
          $set: {
            name: name || 'Untitled Layout',
            data: plainData,
            updatedAt: new Date()
          }
        }
      );

      return NextResponse.json({
        message: 'Layout updated successfully',
        id: id
      });
    } else {
      // Create new document
      result = await db.collection('layouts').insertOne({
        name: name || 'Untitled Layout',
        data: plainData,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      return NextResponse.json({
        message: 'Layout saved successfully',
        id: result.insertedId
      });
    }
  } catch (error: any) {
    console.error('Save error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
