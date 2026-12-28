import CocoaBeltDrawing from './CocoaBeltDrawing';
import EventConnectDrawing from './EventConnectDrawing';
import FileServiceDrawing from './FileServiceDrawing';

/** Keyed by a project's `drawing` field in src/data/projects.js. */
export const DRAWINGS = {
  'file-service': FileServiceDrawing,
  'event-connect': EventConnectDrawing,
  'ghana-cocoa-belt': CocoaBeltDrawing,
};
