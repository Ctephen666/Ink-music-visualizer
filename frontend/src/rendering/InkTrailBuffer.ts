import type { CanvasSize } from "./RenderContext";

export class InkTrailBuffer {
  private canvas: HTMLCanvasElement;
  private tempCanvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private tempCtx: CanvasRenderingContext2D;
  private size: CanvasSize = { width: 0, height: 0, dpr: 1 };

  constructor() {
    this.canvas = document.createElement("canvas");
    this.tempCanvas = document.createElement("canvas");

    const ctx = this.canvas.getContext("2d");
    const tempCtx = this.tempCanvas.getContext("2d");
    if (!ctx || !tempCtx) {
      throw new Error("浏览器不支持 Canvas 2D");
    }

    this.ctx = ctx;
    this.tempCtx = tempCtx;
  }

  resize(size: CanvasSize) {
    this.size = size;
    const pixelWidth = Math.floor(size.width * size.dpr);
    const pixelHeight = Math.floor(size.height * size.dpr);

    this.canvas.width = pixelWidth;
    this.canvas.height = pixelHeight;
    this.tempCanvas.width = pixelWidth;
    this.tempCanvas.height = pixelHeight;
    this.ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
    this.tempCtx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
    this.clear();
  }

  clear() {
    this.ctx.clearRect(0, 0, this.size.width, this.size.height);
    this.tempCtx.clearRect(0, 0, this.size.width, this.size.height);
  }

  fadeAndFlow(flowX: number, flowY: number, decay: number) {
    const { width, height } = this.size;
    if (!width || !height) {
      return;
    }

    // 【残影缓冲】旧墨迹先复制到临时画布，再带透明衰减和平移回写，形成画卷中的流动墨痕。
    this.tempCtx.clearRect(0, 0, width, height);
    this.tempCtx.drawImage(this.canvas, 0, 0, width, height);
    this.ctx.clearRect(0, 0, width, height);
    this.ctx.save();
    this.ctx.globalAlpha = Math.min(0.995, Math.max(0, decay));
    this.ctx.drawImage(this.tempCanvas, flowX, flowY, width, height);
    this.ctx.restore();
  }

  getCanvas() {
    return this.canvas;
  }

  getContext() {
    return this.ctx;
  }
}
