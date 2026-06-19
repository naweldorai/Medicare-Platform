import { Controller, Post, Body, Get, Param, UseGuards, Request, UseInterceptors, UploadedFile, Res } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { IaService } from './ia.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('ia')
@UseGuards(JwtAuthGuard)
export class IaController {
  constructor(private iaService: IaService) {}

  @Post('chat')
  @UseInterceptors(FileInterceptor('image'))
  async chat(
    @Request() req,
    @Body() body: { sessionId: string; message: string },
    @UploadedFile() file?: any,
  ) {
    const imageBase64 = file ? file.buffer.toString('base64') : undefined;
    return this.iaService.chat(req.user.id, body.sessionId, body.message, imageBase64);
  }

  @Post('analyser')
  async analyser(@Request() req, @Body() body: { symptomes: string }) {
    return this.iaService.analyserSymptomes(req.user.id, body.symptomes);
  }

  @Get('chat/:sessionId')
  getChatHistory(@Param('sessionId') sessionId: string) {
    return this.iaService.getHistoriqueChat(sessionId);
  }

  // ── Liste de toutes les sessions du patient (sidebar) ──
  @Get('sessions')
  getSessions(@Request() req) {
    return this.iaService.getSessionsList(req.user.id);
  }

  @Get('historique')
  getHistorique(@Request() req) {
    return this.iaService.getHistoriqueAnalyses(req.user.id);
  }

  // ── Générer le rapport PDF d'une session ──
  @Get('rapport-pdf/:sessionId')
  async genererRapportPdf(@Request() req, @Param('sessionId') sessionId: string, @Res() res) {
    const pdfBuffer = await this.iaService.genererRapportPdf(req.user.id, sessionId);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=rapport-medical-${sessionId.slice(0, 8)}.pdf`,
    });
    res.send(pdfBuffer);
  }
}