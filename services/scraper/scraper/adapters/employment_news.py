from .generic_html import GenericHtmlAdapter


class EmploymentNewsAdapter(GenericHtmlAdapter):
    def __init__(self):
        super().__init__("employment_news")
