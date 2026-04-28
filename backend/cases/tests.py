from django.test import TestCase, Client
from django.contrib.auth import get_user_model
from rest_framework.test import APIRequestFactory, APIClient
from rest_framework import status
import json

from .models import Case
from .serializers import CaseSerializer

User = get_user_model()


class CaseGenerationTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="tester@example.com",
            full_name="Tester",
            role="INVESTIGATOR",
            password="testpass",
        )
        self.factory = APIRequestFactory()

    def test_generate_case_number_random_unique_length(self):
        value = Case.generate_case_number()
        self.assertIn(len(value), (5, 6, 8))
        self.assertTrue(value.isalnum())
        self.assertEqual(value, value.upper())

        Case.objects.create(case_number=value, title="Test", description="Sample")
        next_value = Case.generate_case_number()
        self.assertNotEqual(next_value, value)

    def test_serializer_create_assigns_unique_case_number(self):
        request = self.factory.post("/cases/")
        request.user = self.user

        serializer = CaseSerializer(
            data={
                "title": "Generated Case",
                "description": "New evidence case.",
            },
            context={"request": request},
        )
        self.assertTrue(serializer.is_valid(), serializer.errors)
        case = serializer.save()

        self.assertIsNotNone(case.case_number)
        self.assertIn(len(case.case_number), (5, 6, 8))
        self.assertEqual(case.created_by, self.user)
        self.assertTrue(Case.objects.filter(case_number=case.case_number).exists())


class CaseAPIIntegrationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="investigator@agency.gov",
            full_name="Investigator",
            role="INVESTIGATOR",
            password="securepass123",
        )
        self.admin = User.objects.create_user(
            email="admin@agency.gov",
            full_name="Admin",
            role="ADMIN",
            password="adminpass123",
        )

    def test_case_creation_endpoint_generates_unique_case_number(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.post(
            "/api/cases/list/",
            {
                "title": "Bank Robbery Investigation",
                "description": "Suspected armed robbery at First National Bank on 4/15/2026.",
                "status": "OPEN",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        data = response.json()
        self.assertIn("case_number", data)
        self.assertIn("id", data)
        self.assertEqual(data["title"], "Bank Robbery Investigation")
        self.assertIn(len(data["case_number"]), (5, 6, 8))
        self.assertEqual(data["created_by"], self.user.id)

    def test_case_numbers_are_unique_across_multiple_creates(self):
        self.client.force_authenticate(user=self.user)
        case_numbers = set()

        for i in range(5):
            response = self.client.post(
                "/api/cases/list/",
                {
                    "title": f"Case {i}",
                    "description": f"Description {i}",
                    "status": "OPEN",
                },
                format="json",
            )

            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
            case_number = response.json()["case_number"]
            self.assertNotIn(
                case_number, case_numbers, f"Duplicate case number: {case_number}"
            )
            case_numbers.add(case_number)

        self.assertEqual(len(case_numbers), 5)

    def test_case_created_by_is_set_to_requesting_user(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.post(
            "/api/cases/list/",
            {
                "title": "Murder Investigation",
                "description": "Homicide case.",
                "status": "IN_PROGRESS",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        data = response.json()
        self.assertEqual(data["created_by"], self.user.id)
        self.assertEqual(data["created_by_detail"]["email"], "investigator@agency.gov")

    def test_admin_can_view_all_cases(self):
        case1 = Case.objects.create(
            case_number="ABC12",
            title="Case 1",
            description="User 1 case",
            created_by=self.user,
        )
        case2 = Case.objects.create(
            case_number="XYZ99",
            title="Case 2",
            description="Admin case",
            created_by=self.admin,
        )

        self.client.force_authenticate(user=self.admin)
        response = self.client.get("/api/cases/list/", format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        response_data = response.json()
        data = response_data["results"] if isinstance(response_data, dict) and "results" in response_data else response_data
        self.assertEqual(len(data), 2)

    def test_investigator_can_only_see_own_cases(self):
        other_user = User.objects.create_user(
            email="other@agency.gov",
            full_name="Other Investigator",
            role="INVESTIGATOR",
            password="pass123",
        )

        case1 = Case.objects.create(
            case_number="CASE1",
            title="My Case",
            description="Created by me",
            created_by=self.user,
        )
        case2 = Case.objects.create(
            case_number="CASE2",
            title="Other Case",
            description="Created by other",
            created_by=other_user,
        )

        self.client.force_authenticate(user=self.user)
        response = self.client.get("/api/cases/list/", format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        response_data = response.json()
        data = response_data["results"] if isinstance(response_data, dict) and "results" in response_data else response_data
        self.assertEqual(len(data), 1)
        self.assertEqual(data[0]["case_number"], "CASE1")
