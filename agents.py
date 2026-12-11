from langchain.agents import create_agent
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from tools import web_search,scrape_url
from dotenv import load_dotenv
load_dotenv()

#model setup -no creative
llm = ChatGoogleGenerativeAI(model="gemini-3.5-flash-lite",temperature=0)

#1st agent
def build_search_agent():
     return create_agent(
          model=llm,
          tools=[web_search]
     )
#2nd agent
def build_reader_agent():
     return create_agent(
          model=llm,
          tools=[scrape_url]
     )

#writer chain 
writer_prompt=ChatPromptTemplate.from_messages([
     ("system","You are an expert research writer.Write clear,structured and insightful reports."),
     ("human","""Write a detailed research report on the topic below.
     
     Topic :{topic}
     
     Reseach Gathered:
     {research}
     
     Structure the report as:
     -Introduction
     -key Findingd(minimum 3 well-explained points)
     -Conclusion
     -Sources(list all URLS found in the research)
     
     be datiled,factual and professional."""),
])

writer_chain=writer_prompt | llm | StrOutputParser()

#critic_chain

critic_prompt=ChatPromptTemplate.from_messages([
     ("system","You are a sharp and constructive research critic . Be honest and specific."),
     ("human","""Reveiw the research report and evalute it stictly.
     Report:
     {report}
     
     Respond in this exact format:
     
     Score:X/10
     
     Strengths:
     -...
     -...
     
     Areas to Improve:
     -...
     -...

     One line verdict:
     ...
     """),

])

critic_chain=critic_prompt|llm|StrOutputParser()