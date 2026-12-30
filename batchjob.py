from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
import faiss
from langchain_community.docstore.in_memory import InMemoryDocstore
from langchain_community.vectorstores import FAISS

# step 1: load tcs report pdf file, store into documents 
loader = PyPDFLoader( file_path = "D:\Final GenAi project\TcsChatBot Project\documents\Tcs.pdf",)
documents=loader.load()

print('total documents:',len(documents))

# step 2: convert documents to smaller chunks 
Text_Splitter = RecursiveCharacterTextSplitter(
     chunk_size=2000,
     chunk_overlap= 500,
)
# lets us load chunks
mychunks =  Text_Splitter.split_documents(documents)
print('total chunks : ',len(mychunks))

#step 3: create embedding model 

embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-mpnet-base-v2")

#step 4: create faiss db

index = faiss.IndexFlatL2(len(embeddings.embed_query("hello world")))

vector_store = FAISS(
    embedding_function=embeddings,
    index=index,
    docstore=InMemoryDocstore(),
    index_to_docstore_id={},

)

# step 5: store our chunks into vector db 

vector_store.add_documents(mychunks)
print('successfully stored vector db')

# step 6: store vector store [db]permenantly

vector_store.save_local("tcs_doc_index")
print('successfully stored vector db locally')