// src/components/ArticleEditor/RichTextEditor.jsx
import React, { useState } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { 
  Form, 
  Input, 
  Button, 
  Select, 
  Space, 
  message, 
  Card,
  Divider,
  Tag,
  Modal,
  Tabs
} from 'antd';
import { 
  SaveOutlined, 
  CloseOutlined,
  PlusOutlined,
  EyeOutlined
} from '@ant-design/icons';
import './RichTextEditor.css';

const { TextArea } = Input;
const { Option } = Select;
const { TabPane } = Tabs;

const RichTextEditor = ({ 
  initialData = {}, 
  onSave, 
  onCancel, 
  mode = 'create',
  loading = false 
}) => {
  const [form] = Form.useForm();
  const [content, setContent] = useState(initialData.content || '');
  const [tags, setTags] = useState(initialData.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [tagInputVisible, setTagInputVisible] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);

  // 编辑器模块配置
  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['link', 'image'],
      ['clean']
    ]
  };

  // 表单提交
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      if (!content.trim()) {
        message.error('请填写文章内容');
        return;
      }

      const articleData = {
        ...values,
        content,
        tags
      };

      await onSave(articleData);
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  // 处理标签
  const handleTagInputConfirm = () => {
    if (tagInput && tags.indexOf(tagInput) === -1) {
      setTags([...tags, tagInput]);
    }
    setTagInputVisible(false);
    setTagInput('');
  };

  const removeTag = (removedTag) => {
    const newTags = tags.filter(tag => tag !== removedTag);
    setTags(newTags);
  };

  // 常用标签
  const commonTags = [
    '技术', '前端', 'React', 'JavaScript', 'CSS', 
    'Node.js', 'TypeScript', 'Vue', 'Web开发', '编程'
  ];

  return (
    <div className="rich-text-editor">
      <Tabs defaultActiveKey="editor">
        <TabPane tab="编辑" key="editor">
          <Form
            form={form}
            layout="vertical"
            initialValues={{
              title: initialData.title || '',
              excerpt: initialData.excerpt || '',
              category: initialData.category || '技术',
              author: initialData.author || ''
            }}
          >
            {/* 基本信息 */}
            <Card title="基本信息" size="small" className="editor-section">
              <Form.Item
                name="title"
                label="文章标题"
                rules={[
                  { required: true, message: '请输入文章标题' },
                  { max: 100, message: '标题不能超过100个字符' }
                ]}
              >
                <Input 
                  placeholder="请输入文章标题" 
                  size="large"
                  maxLength={100}
                  showCount
                />
              </Form.Item>

              <Form.Item
                name="excerpt"
                label="文章摘要"
              >
                <TextArea
                  placeholder="请输入文章摘要（可选）"
                  rows={3}
                  maxLength={300}
                  showCount
                />
              </Form.Item>

              <div className="form-row">
                <Form.Item
                  name="category"
                  label="分类"
                  style={{ flex: 1 }}
                >
                  <Select placeholder="选择分类">
                    <Option value="技术">技术</Option>
                    <Option value="前端">前端</Option>
                    <Option value="后端">后端</Option>
                    <Option value="移动开发">移动开发</Option>
                    <Option value="人工智能">人工智能</Option>
                    <Option value="生活">生活</Option>
                    <Option value="读书">读书</Option>
                    <Option value="其他">其他</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="author"
                  label="作者"
                  style={{ flex: 1 }}
                >
                  <Input 
                    placeholder="作者名称" 
                  />
                </Form.Item>
              </div>
            </Card>

            {/* 标签 */}
            <Card title="文章标签" size="small" className="editor-section">
              <div className="tags-container">
                <div className="current-tags">
                  {tags.map(tag => (
                    <Tag 
                      key={tag} 
                      closable 
                      onClose={() => removeTag(tag)}
                      className="article-tag"
                    >
                      {tag}
                    </Tag>
                  ))}
                </div>
                
                <div className="tag-input-area">
                  {tagInputVisible ? (
                    <Input
                      size="small"
                      value={tagInput}
                      onChange={e => setTagInput(e.target.value)}
                      onBlur={handleTagInputConfirm}
                      onPressEnter={handleTagInputConfirm}
                      autoFocus
                      placeholder="输入标签"
                    />
                  ) : (
                    <Button 
                      size="small" 
                      type="dashed" 
                      onClick={() => setTagInputVisible(true)}
                      icon={<PlusOutlined />}
                    >
                      添加标签
                    </Button>
                  )}
                </div>

                <div className="common-tags">
                  <span className="common-tags-label">常用标签：</span>
                  {commonTags.map(tag => (
                    <Tag 
                      key={tag}
                      className="common-tag"
                      onClick={() => {
                        if (!tags.includes(tag)) {
                          setTags([...tags, tag]);
                        }
                      }}
                    >
                      {tag}
                    </Tag>
                  ))}
                </div>
              </div>
            </Card>

            {/* 富文本编辑器 */}
            <Card title="文章内容" size="small" className="editor-section content-section">
              <div className="quill-wrapper">
                <ReactQuill
                  theme="snow"
                  value={content}
                  onChange={setContent}
                  modules={modules}
                  placeholder="开始你的创作..."
                  className="quill-editor"
                />
              </div>
            </Card>
          </Form>
        </TabPane>
        
        <TabPane tab="预览" key="preview">
          <div className="preview-content">
            <div 
              className="preview-html"
              dangerouslySetInnerHTML={{ __html: content || '<p>暂无内容</p>' }}
            />
          </div>
        </TabPane>
      </Tabs>

      {/* 操作按钮 */}
      <Divider />
      <div className="editor-actions">
        <Space>
          <Button 
            onClick={onCancel}
            icon={<CloseOutlined />}
          >
            取消
          </Button>
          <Button 
            onClick={() => setPreviewVisible(true)}
            icon={<EyeOutlined />}
          >
            预览
          </Button>
          <Button 
            type="primary" 
            onClick={handleSubmit}
            icon={<SaveOutlined />}
            loading={loading}
          >
            {mode === 'create' ? '发布文章' : '保存修改'}
          </Button>
        </Space>
      </div>

      {/* 预览模态框 */}
      <Modal
        title="文章预览"
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={[
          <Button key="close" onClick={() => setPreviewVisible(false)}>
            关闭
          </Button>
        ]}
        width={800}
      >
        <div 
          className="modal-preview"
          dangerouslySetInnerHTML={{ __html: content || '<p>暂无内容</p>' }}
        />
      </Modal>
    </div>
  );
};

export default RichTextEditor;