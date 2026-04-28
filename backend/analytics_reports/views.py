import csv
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from evidence.models import Evidence
from cases.models import Case
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter

class ReportGenerationView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, evidence_id, format='pdf'):
        evidence = get_object_or_404(Evidence, pk=evidence_id)
        
        if format == 'csv':
            return self.generate_csv(evidence)
        return self.generate_pdf(evidence)

    def generate_csv(self, evidence):
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = f'attachment; filename="evidence_report_{evidence.evidence_id}.csv"'
        
        writer = csv.writer(response)
        writer.writerow(['Property', 'Value'])
        writer.writerow(['Case', evidence.case.case_number])
        writer.writerow(['Evidence ID', evidence.evidence_id])
        writer.writerow(['Title', evidence.title])
        writer.writerow(['Hash (SHA-256)', evidence.sha256_hash])
        writer.writerow(['Status', evidence.verification_status])
        writer.writerow(['Blockchain TX', evidence.blockchain_tx_id])
        
        return response

    def generate_pdf(self, evidence):
        response = HttpResponse(content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="evidence_report_{evidence.evidence_id}.pdf"'
        
        p = canvas.Canvas(response, pagesize=letter)
        p.setFont("Helvetica-Bold", 16)
        p.drawString(100, 750, "Digital Evidence Integrity Report")
        
        p.setFont("Helvetica", 12)
        p.drawString(100, 720, f"Case Number: {evidence.case.case_number}")
        p.drawString(100, 705, f"Evidence ID: {evidence.evidence_id}")
        p.drawString(100, 690, f"Title: {evidence.title}")
        p.drawString(100, 675, f"File Type: {evidence.file_type}")
        
        p.drawString(100, 640, "Cryptographic Fingerprint:")
        p.setFont("Helvetica-Oblique", 10)
        p.drawString(100, 625, f"{evidence.sha256_hash}")
        
        p.setFont("Helvetica", 12)
        p.drawString(100, 590, f"Verification Status: {evidence.verification_status}")
        p.drawString(100, 575, f"Blockchain Status: {evidence.blockchain_status}")
        p.drawString(100, 560, f"Blockchain Transaction: {evidence.blockchain_tx_id}")
        
        p.showPage()
        p.save()
        return response

class DashboardMetricsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        total_cases = Case.objects.count()
        total_evidence = Evidence.objects.count()
        anchored_evidence = Evidence.objects.filter(blockchain_status='ANCHORED').count()
        tamper_alerts = Evidence.objects.filter(verification_status='TAMPERED').count()
        
        return Response({
            'total_cases': total_cases,
            'total_evidence': total_evidence,
            'anchored_evidence': anchored_evidence,
            'tamper_alerts': tamper_alerts,
        })
