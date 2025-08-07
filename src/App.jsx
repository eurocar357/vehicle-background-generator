import { useState, useRef } from \'react\'
import { Button } from \'@/components/ui/button.jsx\'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from \'@/components/ui/card.jsx\'
import { Progress } from \'@/components/ui/progress.jsx\'
import { Upload, Download, Eye, Car, Sparkles, CheckCircle, XCircle, Loader2 } from \'lucide-react\'
import \'./App.css\'

function App() {
  const [files, setFiles] = useState([])
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [processedFiles, setProcessedFiles] = useState([])
  const fileInputRef = useRef(null)

  const handleFileSelect = (event) => {
    const selectedFiles = Array.from(event.target.files)
    const imageFiles = selectedFiles.filter(file => 
      file.type.startsWith(\'image/\')
    )
    
    setFiles(imageFiles)
    setProcessedFiles([])
  }

  const handleDrop = (event) => {
    event.preventDefault()
    const droppedFiles = Array.from(event.dataTransfer.files)
    const imageFiles = droppedFiles.filter(file => 
      file.type.startsWith(\'image/\')
    )
    
    setFiles(imageFiles)
    setProcessedFiles([])
  }

  const handleDragOver = (event) => {
    event.preventDefault()
  }

  const uploadFiles = async () => {
    if (files.length === 0) return

    setUploading(true)
    setUploadProgress(0)

    const formData = new FormData()
    files.forEach(file => {
      formData.append(\'files\', file)
    })

    try {
      const response = await fetch(\'http://localhost:5000/api/photoroom/upload\', {
        method: \'POST\',
        body: formData,
      } )

      if (response.ok) {
        const result = await response.json()
        setProcessedFiles(result.files)
        setUploadProgress(100)
      } else {
        console.error(\'Erro no upload:\', response.statusText)
      }
    } catch (error) {
      console.error(\'Erro na requisição:\', error)
    } finally {
      setUploading(false)
    }
  }

  const downloadFile = (filename) => {
    window.open(`http://localhost:5000/api/photoroom/download/${filename}`, \'_blank\' )
  }

  const previewFile = (filename) => {
    window.open(`http://localhost:5000/api/photoroom/preview/${filename}`, \'_blank\' )
  }

  const removeFile = (index) => {
    const newFiles = files.filter((_, i) => i !== index)
    setFiles(newFiles)
  }

  const clearAll = () => {
    setFiles([])
    setProcessedFiles([])
    setUploadProgress(0)
    if (fileInputRef.current) {
      fileInputRef.current.value = \'\'
    }
  }

  return (
    <div className=\"min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4\">
      <div className=\"max-w-6xl mx-auto\">
        {/* Header */}
        <div className=\"text-center mb-8\">
          <div className=\"flex items-center justify-center gap-3 mb-4\">
            <Car className=\"h-10 w-10 text-blue-600\" />
            <Sparkles className=\"h-8 w-8 text-yellow-500\" />
          </div>
          <h1 className=\"text-4xl font-bold text-gray-900 mb-2\">
            Gerador de Fundos para Veículos
          </h1>
          <p className=\"text-lg text-gray-600 max-w-2xl mx-auto\">
            Transforme suas fotos de veículos com fundos profissionais de estúdio fotográfico usando IA
          </p>
        </div>

        {/* Upload Area */}
        <Card className=\"mb-8\">
          <CardHeader>
            <CardTitle className=\"flex items-center gap-2\">
              <Upload className=\"h-5 w-5\" />
              Upload de Imagens
            </CardTitle>
            <CardDescription>
              Selecione múltiplas imagens de veículos para processar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className=\"border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer\"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className=\"h-12 w-12 text-gray-400 mx-auto mb-4\" />
              <p className=\"text-lg font-medium text-gray-700 mb-2\">
                Clique aqui ou arraste suas imagens
              </p>
              <p className=\"text-sm text-gray-500\">
                Suporta JPG, PNG, GIF, BMP, WebP
              </p>
              <input
                ref={fileInputRef}
                type=\"file\"
                multiple
                accept=\"image/*\"
                onChange={handleFileSelect}
                className=\"hidden\"
              />
            </div>

            {files.length > 0 && (
              <div className=\"mt-6\">
                <div className=\"flex items-center justify-between mb-4\">
                  <h3 className=\"text-lg font-medium\">
                    {files.length} arquivo(s) selecionado(s)
                  </h3>
                  <div className=\"flex gap-2\">
                    <Button
                      onClick={uploadFiles}
                      disabled={uploading}
                      className=\"bg-blue-600 hover:bg-blue-700\"
                    >
                      {uploading ? (
                        <>
                          <Loader2 className=\"h-4 w-4 mr-2 animate-spin\" />
                          Processando...
                        </>
                      ) : (
                        <>
                          <Sparkles className=\"h-4 w-4 mr-2\" />
                          Gerar Fundos
                        </>
                      )}
                    </Button>
                    <Button variant=\"outline\" onClick={clearAll}>
                      Limpar Tudo
                    </Button>
                  </div>
                )}

                {uploading && (
                  <div className=\"mb-4\">
                    <Progress value={uploadProgress} className=\"w-full\" />
                    <p className=\"text-sm text-gray-600 mt-2\">
                      Processando imagens com IA...
                    </p>
                  </div>
                )}

                <div className=\"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4\">
                  {files.map((file, index) => (
                    <div key={index} className=\"border rounded-lg p-4 bg-white\">
                      <div className=\"flex items-center justify-between mb-2\">
                        <p className=\"text-sm font-medium truncate flex-1\">
                          {file.name}
                        </p>
                        <Button
                          variant=\"ghost\"
                          size=\"sm\"
                          onClick={() => removeFile(index)}
                          className=\"text-red-500 hover:text-red-700\"
                        >
                          <XCircle className=\"h-4 w-4\" />
                        </Button>
                      </div>
                      <p className=\"text-xs text-gray-500\">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results */}
        {processedFiles.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className=\"flex items-center gap-2\">
                <CheckCircle className=\"h-5 w-5 text-green-600\" />
                Resultados do Processamento
              </CardTitle>
              <CardDescription>
                Suas imagens com novos fundos estão prontas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className=\"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6\">
                {processedFiles.map((file, index) => (
                  <div key={index} className=\"border rounded-lg p-4 bg-white\">
                    <div className=\"flex items-center gap-2 mb-3\">
                      {file.status === \'success\' ? (
                        <CheckCircle className=\"h-5 w-5 text-green-600\" />
                      ) : (
                        <XCircle className=\"h-5 w-5 text-red-600\" />
                      )}
                      <p className=\"text-sm font-medium truncate flex-1\">
                        {file.original_filename}
                      </p>
                    </div>

                    {file.status === \'success\' ? (
                      <div className=\"flex gap-2\">
                        <Button
                          size=\"sm\"
                          variant=\"outline\"
                          onClick={() => previewFile(file.processed_filename)}
                          className=\"flex-1\"
                        >
                          <Eye className=\"h-4 w-4 mr-1\" />
                          Visualizar
                        </Button>
                        <Button
                          size=\"sm\"
                          onClick={() => downloadFile(file.processed_filename)}
                          className=\"flex-1 bg-green-600 hover:bg-green-700\"
                        >
                          <Download className=\"h-4 w-4 mr-1\" />
                          Baixar
                        </Button>
                      </div>
                    ) : (
                      <p className=\"text-sm text-red-600\">
                        {file.message || \'Erro no processamento\'}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Footer */}
        <div className=\"text-center mt-12 text-gray-500\">
          <p className=\"text-sm\">
            Powered by PhotoRoom API • Geração de fundos com IA
          </p>
        </div>
      </div>
    </div>
  )
}

export default App
