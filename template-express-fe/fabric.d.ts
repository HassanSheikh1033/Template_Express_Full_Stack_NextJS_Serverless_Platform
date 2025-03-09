import { fabric as fabricNamespace } from 'fabric';

declare module 'fabric' {
  export interface Canvas extends fabricNamespace.Canvas {
    getObjects(): Object[];
  }
  export interface Object extends fabricNamespace.Object {
    data?: any;
    set(key: string, value: any): void;
  }
  export interface Rect extends fabricNamespace.Rect {
    width: number;
    height: number;
  }
  export interface Circle extends fabricNamespace.Circle {
    radius: number;
  }
  export interface IText extends fabricNamespace.IText {
    fontSize?: number;
    fontFamily?: string;
    fontStyle?: string;
    fontWeight?: string | number;
    text: string;
  }
  export interface Image extends fabricNamespace.Image {}
  export interface Path extends fabricNamespace.Path {}

  export interface ICanvasOptions extends fabricNamespace.ICanvasOptions {}
  export interface IObjectOptions extends fabricNamespace.IObjectOptions {}
  export interface IRectOptions extends fabricNamespace.IRectOptions {}
  export interface ICircleOptions extends fabricNamespace.ICircleOptions {}
  export interface ITextOptions extends fabricNamespace.ITextOptions {}
  export interface IImageOptions extends fabricNamespace.IImageOptions {}
  export interface IPathOptions extends fabricNamespace.IPathOptions {}

  export class Canvas {
    constructor(element: HTMLCanvasElement, options?: ICanvasOptions);
    dispose(): void;
    add(object: Object): void;
    setWidth(width: number): void;
    setHeight(height: number): void;
    renderAll(): void;
    setActiveObject(object: Object): void;
    clear(): void;
    toDataURL(options?: any): string;
    remove(object: Object): void;
    setBackgroundColor(color: string, callback?: () => void): void;
    backgroundColor: string;
    width: number;
    height: number;
  }

  export class Object {
    left: number;
    top: number;
    width: number;
    height: number;
    fill: string;
    stroke: string;
    strokeWidth: number;
    scaleX: number;
    scaleY: number;
    angle: number;
    type: string;
    getScaledWidth(): number;
    getScaledHeight(): number;
    data?: any;
    set(key: string, value: any): void;
  }

  export class Rect extends Object {
    constructor(options?: IRectOptions);
    width: number;
    height: number;
  }

  export class Circle extends Object {
    constructor(options?: ICircleOptions);
    radius: number;
  }

  export class IText extends Object {
    fontSize?: number;
    fontFamily?: string;
    fontStyle?: string;
    fontWeight?: string | number;
    text: string;
    constructor(text: string, options?: ITextOptions);
  }

  export class Image extends Object {
    constructor(imgElement: HTMLImageElement, options?: IImageOptions);
  }

  export class Path extends Object {}

  export const util: {
    uuidv4: () => string;
  };

  export const fabric: {
    Canvas: typeof Canvas;
    Rect: typeof Rect;
    Circle: typeof Circle;
    IText: typeof IText;
    Image: typeof Image;
    Path: typeof Path;
  };
}

export = fabric;
